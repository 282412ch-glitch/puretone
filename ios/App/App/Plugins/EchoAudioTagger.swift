import Foundation

/// Pure-Swift lossless & MP3 metadata tag embedder for MELUNE iOS Downloader.
/// Embeds Title, Artist, Album, HD Cover Artwork (`APIC` / `METADATA_BLOCK_PICTURE`)
/// and Lyrics (`USLT` / Vorbis `LYRICS`) cleanly into `Documents/MELUNE` files.
enum EchoAudioTagger {

    static func embedTags(
        fileURL: URL,
        title: String,
        artist: String,
        album: String,
        lyrics: String?,
        coverData: Data?,
        coverMime: String = "image/jpeg"
    ) {
        let ext = fileURL.pathExtension.lowercased()
        if ext == "mp3" {
            embedId3v23(
                fileURL: fileURL,
                title: title,
                artist: artist,
                album: album,
                lyrics: lyrics,
                coverData: coverData,
                coverMime: coverMime
            )
        } else if ext == "flac" {
            embedFlacTags(
                fileURL: fileURL,
                title: title,
                artist: artist,
                album: album,
                lyrics: lyrics,
                coverData: coverData,
                coverMime: coverMime
            )
        }
    }

    // MARK: - ID3v2.3 (MP3)

    private static func embedId3v23(
        fileURL: URL,
        title: String,
        artist: String,
        album: String,
        lyrics: String?,
        coverData: Data?,
        coverMime: String
    ) {
        guard let original = try? Data(contentsOf: fileURL), !original.isEmpty else { return }

        // Strip any existing ID3v2 header so tags never duplicate
        var audioOffset = 0
        if original.count >= 10,
           original[0] == 0x49, original[1] == 0x44, original[2] == 0x33 { // "ID3"
            let s0 = Int(original[6] & 0x7F)
            let s1 = Int(original[7] & 0x7F)
            let s2 = Int(original[8] & 0x7F)
            let s3 = Int(original[9] & 0x7F)
            let tagSize = (s0 << 21) | (s1 << 14) | (s2 << 7) | s3
            if 10 + tagSize < original.count {
                audioOffset = 10 + tagSize
            }
        }

        var frames = Data()
        if !title.isEmpty { frames.append(makeId3TextFrame(id: "TIT2", text: title)) }
        if !artist.isEmpty { frames.append(makeId3TextFrame(id: "TPE1", text: artist)) }
        if !album.isEmpty { frames.append(makeId3TextFrame(id: "TALB", text: album)) }
        if let lrc = lyrics, !lrc.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            frames.append(makeId3UsltFrame(lyrics: lrc))
        }
        if let img = coverData, !img.isEmpty {
            frames.append(makeId3ApicFrame(imageData: img, mime: coverMime))
        }

        guard !frames.isEmpty else { return }

        var header = Data([0x49, 0x44, 0x33, 0x03, 0x00, 0x00]) // ID3v2.3.0
        let size = frames.count
        header.append(UInt8((size >> 21) & 0x7F))
        header.append(UInt8((size >> 14) & 0x7F))
        header.append(UInt8((size >> 7) & 0x7F))
        header.append(UInt8(size & 0x7F))

        var output = Data(capacity: header.count + frames.count + (original.count - audioOffset))
        output.append(header)
        output.append(frames)
        output.append(original.subdata(in: audioOffset..<original.count))
        try? output.write(to: fileURL, options: .atomic)
    }

    private static func makeId3TextFrame(id: String, text: String) -> Data {
        var payload = Data([0x01]) // UTF-16 with BOM
        if let utf16 = text.data(using: .utf16) {
            payload.append(utf16)
        }
        return wrapId3Frame(id: id, payload: payload)
    }

    private static func makeId3UsltFrame(lyrics: String) -> Data {
        var payload = Data([0x01]) // UTF-16 with BOM
        payload.append(contentsOf: [0x7A, 0x68, 0x6F]) // "zho"
        payload.append(contentsOf: [0xFF, 0xFE, 0x00, 0x00]) // empty descriptor + null terminator
        if let utf16 = lyrics.data(using: .utf16) {
            payload.append(utf16)
        }
        return wrapId3Frame(id: "USLT", payload: payload)
    }

    private static func makeId3ApicFrame(imageData: Data, mime: String) -> Data {
        var payload = Data([0x00]) // ISO-8859-1 encoding for mime & desc
        payload.append(mime.data(using: .ascii) ?? Data("image/jpeg".utf8))
        payload.append(0x00) // mime terminator
        payload.append(0x03) // picture type: front cover
        payload.append(0x00) // empty description terminator
        payload.append(imageData)
        return wrapId3Frame(id: "APIC", payload: payload)
    }

    private static func wrapId3Frame(id: String, payload: Data) -> Data {
        var frame = Data(id.prefix(4).utf8)
        let len = UInt32(payload.count).bigEndian
        withUnsafeBytes(of: len) { frame.append(contentsOf: $0) }
        frame.append(contentsOf: [0x00, 0x00]) // flags
        frame.append(payload)
        return frame
    }

    // MARK: - FLAC Metadata Blocks (VorbisComment + METADATA_BLOCK_PICTURE)

    private static func embedFlacTags(
        fileURL: URL,
        title: String,
        artist: String,
        album: String,
        lyrics: String?,
        coverData: Data?,
        coverMime: String
    ) {
        guard let original = try? Data(contentsOf: fileURL),
              original.count > 42,
              original[0] == 0x66, original[1] == 0x4C, original[2] == 0x61, original[3] == 0x43 else { // "fLaC"
            return
        }

        // Parse existing metadata blocks, preserving STREAMINFO (0) & SEEKTABLE (3) etc., replacing VORBIS_COMMENT (4) & PICTURE (6)
        var preservedBlocks: [(type: UInt8, payload: Data)] = []
        var offset = 4
        var audioStart = -1

        while offset + 4 <= original.count {
            let headerByte = original[offset]
            let isLast = (headerByte & 0x80) != 0
            let blockType = headerByte & 0x7F
            let blockLen = (Int(original[offset + 1]) << 16) | (Int(original[offset + 2]) << 8) | Int(original[offset + 3])
            let bodyStart = offset + 4
            let bodyEnd = bodyStart + blockLen
            guard bodyEnd <= original.count else { return }

            if blockType != 4 && blockType != 6 && blockType != 1 { // drop old comments, pictures, padding
                preservedBlocks.append((type: blockType, payload: original.subdata(in: bodyStart..<bodyEnd)))
            }
            offset = bodyEnd
            if isLast {
                audioStart = offset
                break
            }
        }
        guard audioStart > 0 && audioStart < original.count else { return }

        // Build VorbisComment block (type 4)
        var comments: [String] = []
        if !title.isEmpty { comments.append("TITLE=\(title)") }
        if !artist.isEmpty { comments.append("ARTIST=\(artist)") }
        if !album.isEmpty { comments.append("ALBUM=\(album)") }
        if let lrc = lyrics, !lrc.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            comments.append("LYRICS=\(lrc)")
        }
        if !comments.isEmpty {
            preservedBlocks.append((type: 4, payload: makeVorbisCommentPayload(comments: comments)))
        }

        // Build METADATA_BLOCK_PICTURE (type 6)
        if let img = coverData, !img.isEmpty {
            preservedBlocks.append((type: 6, payload: makeFlacPicturePayload(imageData: img, mime: coverMime)))
        }

        var out = Data("fLaC".utf8)
        for (idx, block) in preservedBlocks.enumerated() {
            let isLast = idx == preservedBlocks.count - 1
            let headerByte: UInt8 = (isLast ? 0x80 : 0x00) | (block.type & 0x7F)
            let len = block.payload.count
            guard len <= 0xFFFFFF else { continue }
            out.append(headerByte)
            out.append(UInt8((len >> 16) & 0xFF))
            out.append(UInt8((len >> 8) & 0xFF))
            out.append(UInt8(len & 0xFF))
            out.append(block.payload)
        }
        out.append(original.subdata(in: audioStart..<original.count))
        try? out.write(to: fileURL, options: .atomic)
    }

    private static func makeVorbisCommentPayload(comments: [String]) -> Data {
        var data = Data()
        let vendor = Data("MELUNE iOS".utf8)
        var vLen = UInt32(vendor.count).littleEndian
        withUnsafeBytes(of: &vLen) { data.append(contentsOf: $0) }
        data.append(vendor)

        var count = UInt32(comments.count).littleEndian
        withUnsafeBytes(of: &count) { data.append(contentsOf: $0) }
        for c in comments {
            let cData = Data(c.utf8)
            var cLen = UInt32(cData.count).littleEndian
            withUnsafeBytes(of: &cLen) { data.append(contentsOf: $0) }
            data.append(cData)
        }
        return data
    }

    private static func makeFlacPicturePayload(imageData: Data, mime: String) -> Data {
        var data = Data()
        func appendBE32(_ val: UInt32) {
            var be = val.bigEndian
            withUnsafeBytes(of: &be) { data.append(contentsOf: $0) }
        }
        let mimeData = Data(mime.utf8)
        appendBE32(3) // Cover (front)
        appendBE32(UInt32(mimeData.count))
        data.append(mimeData)
        appendBE32(0) // description length
        appendBE32(0) // width
        appendBE32(0) // height
        appendBE32(0) // color depth
        appendBE32(0) // indexed colors
        appendBE32(UInt32(imageData.count))
        data.append(imageData)
        return data
    }
}
