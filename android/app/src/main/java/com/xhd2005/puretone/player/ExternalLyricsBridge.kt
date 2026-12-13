package com.xhd2005.puretone.player

import android.content.Context
import android.os.Build
import cn.lyric.getter.api.API as LyricGetterApi
import cn.lyric.getter.api.data.ExtraData as LyricGetterExtraData

/**
 * Abstraction over Lyric-Getter-Api 6.0.0 so pure JVM tests can verify line dispatch,
 * deduplication, pause clearing, and resume restoration without an Android runtime.
 */
interface LyricGetterSink {
    fun isEnabled(): Boolean
    fun sendLyric(lyric: String, packageName: String, delayMs: Int)
    fun clearLyric()
}

private class RealLyricGetterSink : LyricGetterSink {
    private val api by lazy { LyricGetterApi() }

    override fun isEnabled(): Boolean = runCatching { api.hasEnable }.getOrDefault(false)

    override fun sendLyric(lyric: String, packageName: String, delayMs: Int) {
        runCatching {
            val extra = LyricGetterExtraData().apply {
                this.packageName = packageName
                this.customIcon = false
                this.base64Icon = ""
                this.useOwnMusicController = false
                this.delay = delayMs.coerceAtLeast(0)
            }
            api.sendLyric(lyric, extra)
        }
    }

    override fun clearLyric() {
        runCatching { api.clearLyric() }
    }
}

/**
 * Unified external status-bar / island lyric bridge supporting BOTH:
 * 1. **SuperLyricApi 4.0** (Binder IPC, API 26+, auto-downgrades to 3.x legacy channel)
 * 2. **Lyric-Getter-Api 6.0.0** (Xposed-hookable `cn.lyric.getter.api.API`, API 24+)
 *
 * Zero-config & zero-overhead when the user does not run either module.
 */
class ExternalLyricsBridge(
    private val packageName: String,
    private val lyricGetterSink: LyricGetterSink = RealLyricGetterSink(),
    private val enableSuperLyric: Boolean = true,
) {
    constructor(context: Context) : this(
        packageName = context.packageName,
        lyricGetterSink = RealLyricGetterSink(),
        enableSuperLyric = true,
    )

    private var lastActiveLine: String = ""
    private var lastActiveDelayMs: Int = 0
    private var lastPushedLine: String = ""
    private var released: Boolean = false

    fun isLyricGetterActive(): Boolean {
        if (released) return false
        return lyricGetterSink.isEnabled()
    }

    fun onTrackChanged() {
        if (released) return
        lastActiveLine = ""
        lastActiveDelayMs = 0
        clearLyricGetterIfNeeded()
        if (enableSuperLyric && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            SuperLyricV4Bridge.clear()
        }
    }

    fun onLyricsTimelineUpdated(
        songId: String,
        title: String,
        artist: String,
        album: String,
        durationMs: Long,
        lines: List<NativeLyricLine>,
        offsetMs: Long = 0L,
    ) {
        if (released) return
        if (lines.isEmpty()) {
            lastActiveLine = ""
            lastActiveDelayMs = 0
            clearLyricGetterIfNeeded()
            if (enableSuperLyric && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                SuperLyricV4Bridge.clear()
            }
            return
        }
        if (enableSuperLyric && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            SuperLyricV4Bridge.publishTimeline(
                songId = songId,
                title = title,
                artist = artist,
                album = album,
                durationMs = durationMs,
                lines = lines,
                offsetMs = offsetMs,
            )
        }
    }

    fun onActiveLyricLineChanged(
        lineText: String,
        lineDurationMs: Long,
        isPlaying: Boolean,
    ) {
        if (released) return
        val clean = lineText.trim()
        val safeDelay = lineDurationMs.coerceIn(0L, MAX_LYRIC_GETTER_DELAY_MS).toInt()
        lastActiveLine = clean
        lastActiveDelayMs = safeDelay

        if (!lyricGetterSink.isEnabled()) return
        if (!isPlaying || clean.isEmpty()) {
            clearLyricGetterIfNeeded()
            return
        }
        if (clean == lastPushedLine) return
        lastPushedLine = clean
        lyricGetterSink.sendLyric(clean, packageName, safeDelay)
    }

    fun onPlaybackStateChanged(isPlaying: Boolean) {
        if (released) return
        if (!lyricGetterSink.isEnabled()) return
        if (!isPlaying) {
            clearLyricGetterIfNeeded()
        } else if (lastActiveLine.isNotEmpty() && lastPushedLine != lastActiveLine) {
            lastPushedLine = lastActiveLine
            lyricGetterSink.sendLyric(lastActiveLine, packageName, lastActiveDelayMs)
        }
    }

    fun release() {
        if (released) return
        released = true
        lastActiveLine = ""
        lastActiveDelayMs = 0
        clearLyricGetterIfNeeded()
        if (enableSuperLyric && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            SuperLyricV4Bridge.clear()
        }
    }

    private fun clearLyricGetterIfNeeded() {
        if (lastPushedLine.isEmpty()) return
        lastPushedLine = ""
        if (lyricGetterSink.isEnabled()) {
            lyricGetterSink.clearLyric()
        }
    }

    companion object {
        private const val MAX_LYRIC_GETTER_DELAY_MS = 60_000L

        /**
         * Resolves the display duration (ms) of the currently active lyric line from [lines]
         * at [positionMs], used for Lyric-Getter marquee pacing (`ExtraData.delay`).
         */
        fun resolveActiveLineDurationMs(
            lines: List<NativeLyricLine>,
            positionMs: Long,
            offsetMs: Long = 0L,
        ): Long {
            if (lines.isEmpty()) return 0L
            val effectiveMs = (positionMs + offsetMs).coerceAtLeast(0L) + 120L
            var lo = 0
            var hi = lines.size - 1
            var ans = -1
            while (lo <= hi) {
                val mid = (lo + hi) ushr 1
                if (lines[mid].startMs <= effectiveMs) {
                    ans = mid
                    lo = mid + 1
                } else {
                    hi = mid - 1
                }
            }
            val idx = if (ans >= 0) ans else 0
            val active = lines[idx]
            if (active.endMs > active.startMs) {
                return (active.endMs - active.startMs).coerceIn(0L, MAX_LYRIC_GETTER_DELAY_MS)
            }
            val next = lines.getOrNull(idx + 1)
            if (next != null && next.startMs > active.startMs) {
                return (next.startMs - active.startMs).coerceIn(0L, MAX_LYRIC_GETTER_DELAY_MS)
            }
            return 0L
        }
    }
}
