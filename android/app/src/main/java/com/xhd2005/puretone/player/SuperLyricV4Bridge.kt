package com.xhd2005.puretone.player

import android.os.Build
import android.util.Log
import androidx.annotation.RequiresApi
import com.hchen.superlyricapi.SuperLyric
import com.hchen.superlyricapi.model.Line
import com.hchen.superlyricapi.model.Lyric
import com.hchen.superlyricapi.model.Word
import java.util.concurrent.Executors

/**
 * Isolated Android 8.0+ (API 26+) adapter for SuperLyricApi 4.0.
 *
 * Kept in its own class so API 24/25 ART never verifies `com.hchen.superlyricapi.*` classes.
 * SuperLyricApi 4.0 publishes the entire timed lyric document once per track (including
 * word-level KRC timing, translation, and phonetic/romanization), and automatically falls back
 * to the 3.x legacy channel when the host ROM runs an older SuperLyric service.
 */
@RequiresApi(Build.VERSION_CODES.O)
object SuperLyricV4Bridge {
    private const val TAG = "SuperLyricBridge"
    private const val FALLBACK_LINE_DURATION_MS = 3_000L

    private val executor = Executors.newSingleThreadExecutor { runnable ->
        Thread(runnable, "melune-superlyric").apply { isDaemon = true }
    }

    @Volatile
    private var lastPublishedSignature: String = ""

    fun publishTimeline(
        songId: String,
        title: String,
        artist: String,
        album: String,
        durationMs: Long,
        lines: List<NativeLyricLine>,
        offsetMs: Long = 0L,
    ) {
        val doc = buildDocument(
            songId = songId,
            title = title,
            artist = artist,
            album = album,
            durationMs = durationMs,
            lines = lines,
            offsetMs = offsetMs,
        )
        if (doc == null) {
            clear()
            return
        }
        val firstLine = doc.lines.firstOrNull()
        val lastLine = doc.lines.lastOrNull()
        val signature = buildString {
            append(doc.id).append('|')
            append(doc.title).append('|')
            append(doc.duration).append('|')
            append(doc.lineCount).append('|')
            append(offsetMs).append('|')
            append(firstLine?.start ?: -1L).append('|')
            append(firstLine?.text.orEmpty()).append('|')
            append(lastLine?.start ?: -1L)
        }
        if (signature == lastPublishedSignature) return
        lastPublishedSignature = signature
        executor.execute {
            try {
                SuperLyric.publisher().publish(doc)
            } catch (t: Throwable) {
                Log.d(TAG, "SuperLyric publish skipped: ${t.javaClass.simpleName}: ${t.message}")
            }
        }
    }

    fun clear() {
        lastPublishedSignature = ""
        executor.execute {
            try {
                SuperLyric.publisher().clear()
            } catch (t: Throwable) {
                Log.d(TAG, "SuperLyric clear skipped: ${t.javaClass.simpleName}: ${t.message}")
            }
        }
    }

    /**
     * Pure JVM-testable converter from [NativeLyricLine] timeline to SuperLyricApi 4.0 [Lyric].
     * Normalizes unsorted lines, negative offset timestamps, missing/inverted end timestamps,
     * and word timing bounds so SuperLyric's strict constructor invariants are never violated.
     */
    fun buildDocument(
        songId: String,
        title: String,
        artist: String,
        album: String,
        durationMs: Long,
        lines: List<NativeLyricLine>,
        offsetMs: Long = 0L,
    ): Lyric? {
        val cleanId = songId.trim()
        val cleanTitle = title.trim()
        if (cleanId.isEmpty() || cleanTitle.isEmpty() || lines.isEmpty()) return null

        val safeDuration = durationMs.coerceAtLeast(0L)

        data class PreparedLine(
            val start: Long,
            val rawEnd: Long,
            val text: String,
            val translation: String?,
            val phonetic: String?,
            val words: List<Word>?,
        )

        val prepared = ArrayList<PreparedLine>(lines.size)
        for (line in lines) {
            val cleanText = line.text.trim()
            if (cleanText.isEmpty()) continue
            val adjStart = (line.startMs - offsetMs).coerceAtLeast(0L)
            val adjEnd = if (line.endMs > 0L) (line.endMs - offsetMs).coerceAtLeast(adjStart) else 0L
            val builtWords = buildWords(line.words, offsetMs)
            prepared.add(
                PreparedLine(
                    start = adjStart,
                    rawEnd = adjEnd,
                    text = cleanText,
                    translation = line.translation.trim().takeIf { it.isNotEmpty() },
                    phonetic = line.phonetic.trim().takeIf { it.isNotEmpty() },
                    words = builtWords,
                ),
            )
        }
        if (prepared.isEmpty()) return null
        prepared.sortBy { it.start }

        val builtLines = ArrayList<Line>(prepared.size)
        for (i in prepared.indices) {
            val item = prepared[i]
            var resolvedEnd = item.rawEnd
            if (resolvedEnd <= item.start) {
                val nextStart = prepared.drop(i + 1).firstOrNull { it.start > item.start }?.start
                resolvedEnd = when {
                    nextStart != null -> nextStart
                    safeDuration > item.start -> safeDuration
                    else -> item.start + FALLBACK_LINE_DURATION_MS
                }
            }
            val wordMaxEnd = item.words?.maxOfOrNull { it.end } ?: 0L
            if (wordMaxEnd > resolvedEnd) {
                resolvedEnd = wordMaxEnd
            }
            val finalEnd = resolvedEnd.coerceAtLeast(item.start)
            builtLines.add(
                Line(
                    item.text,
                    item.start,
                    finalEnd,
                    item.words,
                    item.translation,
                    item.phonetic,
                ),
            )
        }
        if (builtLines.isEmpty()) return null

        return try {
            Lyric(
                cleanId,
                cleanTitle,
                artist.trim(),
                album.trim(),
                safeDuration,
                builtLines,
            )
        } catch (t: IllegalArgumentException) {
            Log.w(TAG, "SuperLyric document rejected: ${t.message}")
            null
        }
    }

    private fun buildWords(rawWords: List<NativeLyricWord>, offsetMs: Long): List<Word>? {
        if (rawWords.isEmpty()) return null
        val out = ArrayList<Word>(rawWords.size)
        for (w in rawWords) {
            if (w.text.isEmpty()) continue
            val adjStart = (w.startMs - offsetMs).coerceAtLeast(0L)
            val adjEnd = (w.endMs - offsetMs).coerceAtLeast(adjStart)
            out.add(Word(w.text, adjStart, adjEnd))
        }
        if (out.isEmpty()) return null
        out.sortBy { it.start }
        return out
    }
}
