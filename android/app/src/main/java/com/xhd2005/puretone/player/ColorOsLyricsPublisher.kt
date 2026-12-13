package com.xhd2005.puretone.player

import android.media.MediaMetadata
import android.media.Rating
import android.media.session.MediaController
import android.os.Handler
import android.os.Looper
import android.os.Parcel
import androidx.annotation.OptIn
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaSession
import androidx.media3.session.PlatformLyricsSessionAccess

/**
 * Publishes standard platform MediaMetadata lyrics (`lyricInfo` JSON, `android.media.metadata.LYRIC`,
 * `ucar.media.metadata.LYRICS_WHOLE`) and duration fallback (`METADATA_KEY_DURATION`) onto the active
 * Android platform MediaSession across ALL OEMs (ColorOS, OriginOS, HyperOS, One UI, CarLink/AVRCP)
 * since Media3 strips custom `MediaMetadata.extras` when bridging to the platform MediaSession.
 */
@OptIn(UnstableApi::class)
class ColorOsLyricsPublisher(
    session: MediaSession,
    private val enabled: Boolean = true,
) {
    private val platformSession: android.media.session.MediaSession? =
        if (enabled) runCatching { PlatformLyricsSessionAccess.get(session) }.getOrNull() else null
    private val controller: MediaController? = platformSession?.controller

    private var trackTitle: String = ""
    private var trackSongId: String = ""
    private var trackDurationMs: Long = 0L
    private var lyricJson: String? = null
    private var plainLrc: String? = null
    private var lastPublishedSignature: String? = null
    private var released = false

    private val callback = object : MediaController.Callback() {
        override fun onMetadataChanged(metadata: MediaMetadata?) {
            publishMetadata(force = false)
        }
    }

    init {
        val ctrl = controller
        if (ctrl != null) {
            runCatching {
                ctrl.registerCallback(callback, Handler(Looper.getMainLooper()))
            }
        }
    }

    /**
     * Must be called immediately on EVERY track switch (before or as the new MediaItem/Deck activates)
     * so ColorOS 15/16/17 Fluid Cloud (灵动岛) never retains the previous song's `songName` or lyrics.
     */
    fun onTrackChanged(
        title: String,
        artist: String,
        album: String = "",
        songId: String = "",
        durationMs: Long = 0L,
    ) {
        if (released || platformSession == null) return
        trackTitle = title.trim()
        trackSongId = songId.trim()
        trackDurationMs = durationMs.coerceAtLeast(0L)
        plainLrc = null
        lyricJson = if (trackTitle.isNotEmpty()) {
            buildNoLyricInfoJson(trackTitle, artist.trim(), album.trim(), trackSongId)
        } else {
            null
        }
        lastPublishedSignature = null
        publishMetadata(force = true)
    }

    fun updateTrackDuration(durationMs: Long) {
        if (released || platformSession == null) return
        val safe = durationMs.coerceAtLeast(0L)
        if (safe == trackDurationMs) return
        trackDurationMs = safe
        publishMetadata(force = false)
    }

    fun updateLyrics(
        title: String,
        artist: String,
        album: String,
        lines: List<NativeLyricLine>,
        durationMs: Long = 0L,
        songId: String = "",
    ) {
        if (released || platformSession == null) return
        val cleanTitle = title.trim()
        trackTitle = cleanTitle
        if (songId.isNotBlank()) trackSongId = songId.trim()
        if (durationMs > 0L) trackDurationMs = durationMs
        val builtJson = buildLyricInfoJson(cleanTitle, artist, album, lines, trackSongId)
        lyricJson = builtJson ?: if (cleanTitle.isNotEmpty()) {
            buildNoLyricInfoJson(cleanTitle, artist.trim(), album.trim(), trackSongId)
        } else {
            null
        }
        plainLrc = buildPlainLrcText(lines)
        publishMetadata(force = true)
    }

    fun clear() {
        if (released || platformSession == null) return
        trackTitle = ""
        trackSongId = ""
        trackDurationMs = 0L
        lyricJson = null
        plainLrc = null
        lastPublishedSignature = null
        publishMetadata(force = true)
    }

    fun release() {
        if (released) return
        released = true
        runCatching { controller?.unregisterCallback(callback) }
        lyricJson = null
        plainLrc = null
    }

    private fun publishMetadata(force: Boolean = false) {
        if (released) return
        val session = platformSession ?: return
        val ctrl = controller ?: return
        runCatching {
            val original = ctrl.metadata ?: return
            val metaTitle = original.getString(MediaMetadata.METADATA_KEY_TITLE)?.trim().orEmpty()
            val titleMatches = shouldAttachLyricsToMetadata(metaTitle, trackTitle)
            val existingDuration = original.getLong(MediaMetadata.METADATA_KEY_DURATION)
            val needDurationFix = titleMatches && existingDuration <= 0L && trackDurationMs > 0L
            val currentJson = original.getString(LYRIC_INFO_KEY)
            val currentLrc = original.getString(ANDROID_LYRIC_KEY)
            val desiredJson = if (titleMatches) lyricJson else null
            val desiredLrc = if (titleMatches) plainLrc else null
            val sig = "$metaTitle|$trackSongId|${desiredJson.orEmpty()}|${desiredLrc.orEmpty()}|${if (needDurationFix) trackDurationMs else existingDuration}"
            if (!force && currentJson == desiredJson && currentLrc == desiredLrc && !needDurationFix) return
            if (desiredJson == null && desiredLrc == null && currentJson == null && currentLrc == null && !needDurationFix) return

            val candidate = copyMetadata(original).apply {
                if (needDurationFix) {
                    putLong(MediaMetadata.METADATA_KEY_DURATION, trackDurationMs)
                }
                if (desiredJson != null) {
                    putString(LYRIC_INFO_KEY, desiredJson)
                }
                if (desiredLrc != null) {
                    putString(ANDROID_LYRIC_KEY, desiredLrc)
                    putString(UCAR_LYRICS_WHOLE_KEY, desiredLrc)
                }
            }.build()

            val parcel = Parcel.obtain()
            val fits = try {
                candidate.writeToParcel(parcel, 0)
                parcel.dataSize() <= MAX_METADATA_BYTES
            } finally {
                parcel.recycle()
            }
            if ((desiredJson != null || desiredLrc != null) && !fits) return
            session.setMetadata(candidate)
            lastPublishedSignature = sig
        }
    }

    @Suppress("DEPRECATION")
    private fun copyMetadata(original: MediaMetadata): MediaMetadata.Builder {
        val parcel = Parcel.obtain()
        val values = try {
            original.writeToParcel(parcel, 0)
            parcel.setDataPosition(0)
            requireNotNull(parcel.readBundle(MediaMetadata::class.java.classLoader))
        } finally {
            parcel.recycle()
        }
        return MediaMetadata.Builder().apply {
            values.keySet().forEach { key ->
                if (key == LYRIC_INFO_KEY || key == ANDROID_LYRIC_KEY || key == UCAR_LYRICS_WHOLE_KEY) return@forEach
                when (val v = values.get(key)) {
                    is android.graphics.Bitmap -> putBitmap(key, v)
                    is Rating -> putRating(key, v)
                    is Long -> putLong(key, v)
                    is CharSequence -> putText(key, v)
                    null -> when (key) {
                        MediaMetadata.METADATA_KEY_ART,
                        MediaMetadata.METADATA_KEY_ALBUM_ART,
                        MediaMetadata.METADATA_KEY_DISPLAY_ICON -> putBitmap(key, null)
                        MediaMetadata.METADATA_KEY_RATING,
                        MediaMetadata.METADATA_KEY_USER_RATING -> putRating(key, null)
                        else -> putText(key, null)
                    }
                    else -> Unit
                }
            }
        }
    }

    companion object {
        const val LYRIC_INFO_KEY = "lyricInfo"
        const val ANDROID_LYRIC_KEY = "android.media.metadata.LYRIC"
        const val UCAR_LYRICS_WHOLE_KEY = "ucar.media.metadata.LYRICS_WHOLE"
        private const val MAX_METADATA_BYTES = 512 * 1024

        /**
         * Builds standard line-timed LRC text (`[mm:ss.SSS]line`) for OriginOS Atomic Player,
         * HyperOS, Android automotive / CarLink & universal OEM media consumers.
         */
        fun buildPlainLrcText(lines: List<NativeLyricLine>): String? {
            val validLines = lines.filter { it.text.isNotBlank() }
            if (validLines.isEmpty()) return null
            val sb = StringBuilder(validLines.size * 32)
            for (line in validLines) {
                if (sb.isNotEmpty()) sb.append('\n')
                sb.append(formatLrcTimestamp(line.startMs)).append(line.text.trim())
            }
            return sb.toString().takeIf { it.isNotBlank() }
        }

        /**
         * Guards against cross-track lyric bleed (Issue #20): never stamp cached Song A `lyricInfo`
         * onto Song B's platform `MediaMetadata` if the titles disagree.
         */
        fun shouldAttachLyricsToMetadata(metaTitle: String?, expectedTitle: String): Boolean {
            val cleanExpected = expectedTitle.trim()
            if (cleanExpected.isEmpty()) return false
            val cleanMeta = metaTitle?.trim().orEmpty()
            if (cleanMeta.isEmpty()) return true
            return cleanMeta.equals(cleanExpected, ignoreCase = true)
        }

        /**
         * Builds a clean no-lyric placeholder JSON immediately on track change so ColorOS 15/16/17
         * Fluid Cloud updates the island song title & `songId` right away without waiting for network lyrics.
         */
        fun buildNoLyricInfoJson(
            title: String,
            artist: String,
            album: String = "",
            songId: String = "",
        ): String {
            val sb = StringBuilder(160)
            sb.append('{')
            sb.append("\"songName\":\"").append(escapeJson(title.trim())).append('"')
            sb.append(",\"artist\":\"").append(escapeJson(artist.trim())).append('"')
            if (album.isNotBlank()) {
                sb.append(",\"album\":\"").append(escapeJson(album.trim())).append('"')
            }
            if (songId.isNotBlank()) {
                sb.append(",\"songId\":\"").append(escapeJson(songId.trim())).append('"')
            }
            sb.append(",\"lyricType\":0,\"lyric\":\"\",\"noLyric\":true}")
            return sb.toString()
        }

        /**
         * Pure JVM-testable ColorOS `lyricInfo` JSON encoder producing standard line-timed LRC
         * (`[mm:ss.SSS]text`) + optional translation lane + `songId` for ColorOS 17 Fluid Cloud sync.
         */
        fun buildLyricInfoJson(
            title: String,
            artist: String,
            album: String,
            lines: List<NativeLyricLine>,
            songId: String = "",
        ): String? {
            val validLines = lines.filter { it.text.isNotBlank() }
            if (validLines.isEmpty()) return null
            val lyricSb = StringBuilder()
            val transSb = StringBuilder()
            for (line in validLines) {
                val ts = formatLrcTimestamp(line.startMs)
                if (lyricSb.isNotEmpty()) lyricSb.append('\n')
                lyricSb.append(ts).append(line.text.trim())
                val tr = line.translation.trim()
                if (tr.isNotEmpty()) {
                    if (transSb.isNotEmpty()) transSb.append('\n')
                    transSb.append(ts).append(tr)
                }
            }
            if (lyricSb.isEmpty()) return null
            val sb = StringBuilder(lyricSb.length + transSb.length + 160)
            sb.append('{')
            sb.append("\"songName\":\"").append(escapeJson(title.trim())).append('"')
            sb.append(",\"artist\":\"").append(escapeJson(artist.trim())).append('"')
            if (album.isNotBlank()) {
                sb.append(",\"album\":\"").append(escapeJson(album.trim())).append('"')
            }
            if (songId.isNotBlank()) {
                sb.append(",\"songId\":\"").append(escapeJson(songId.trim())).append('"')
            }
            sb.append(",\"lyricType\":0,\"noLyric\":false")
            sb.append(",\"lyric\":\"").append(escapeJson(lyricSb.toString())).append('"')
            if (transSb.isNotEmpty()) {
                sb.append(",\"translation\":\"").append(escapeJson(transSb.toString())).append('"')
            }
            sb.append('}')
            return sb.toString()
        }

        private fun escapeJson(raw: String): String {
            val sb = StringBuilder(raw.length + 16)
            for (ch in raw) {
                when (ch) {
                    '\\' -> sb.append("\\\\")
                    '"' -> sb.append("\\\"")
                    '\n' -> sb.append("\\n")
                    '\r' -> sb.append("\\r")
                    '\t' -> sb.append("\\t")
                    else -> if (ch.code < 0x20) {
                        sb.append("\\u%04x".format(ch.code))
                    } else {
                        sb.append(ch)
                    }
                }
            }
            return sb.toString()
        }

        fun formatLrcTimestamp(ms: Long): String {
            val safe = ms.coerceAtLeast(0L)
            val minutes = safe / 60_000L
            val seconds = (safe % 60_000L) / 1_000L
            val millis = safe % 1_000L
            return "[%02d:%02d.%03d]".format(minutes, seconds, millis)
        }
    }
}
