package com.xhd2005.puretone.plugins

import android.content.pm.ActivityInfo

/**
 * Adaptive screen orientation policy for phones vs. Android tablets & unfolded foldables.
 * - Compact phones (smallestScreenWidthDp < 600dp) stay portrait-locked by default to prevent
 *   accidental rotation during one-handed listening (except when explicitly entering Landscape Studio).
 * - Tablets & unfolded foldables (smallestScreenWidthDp >= 600dp) use SCREEN_ORIENTATION_FULL_USER
 *   so users can freely rotate between landscape and portrait respecting their system auto-rotate setting.
 */
object TabletOrientationPolicy {
    const val TABLET_MIN_SMALLEST_WIDTH_DP = 600

    @JvmStatic
    fun isTabletOrUnfolded(smallestScreenWidthDp: Int): Boolean {
        return smallestScreenWidthDp >= TABLET_MIN_SMALLEST_WIDTH_DP
    }

    @JvmStatic
    fun defaultOrientationFor(smallestScreenWidthDp: Int): Int {
        return defaultOrientationFor(smallestScreenWidthDp, null)
    }

    @JvmStatic
    fun defaultOrientationFor(smallestScreenWidthDp: Int, formFactor: String?): Int {
        if (formFactor == DeviceFormFactorDetector.FORM_TV) {
            return ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        }
        if (formFactor == DeviceFormFactorDetector.FORM_CAR) {
            return ActivityInfo.SCREEN_ORIENTATION_FULL_USER
        }
        return if (isTabletOrUnfolded(smallestScreenWidthDp)) {
            ActivityInfo.SCREEN_ORIENTATION_FULL_USER
        } else {
            ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        }
    }

    @JvmStatic
    fun exitLandscapeStageOrientationFor(smallestScreenWidthDp: Int): Int {
        return defaultOrientationFor(smallestScreenWidthDp)
    }

    @JvmStatic
    fun willRotationChange(
        currentIsLandscape: Boolean,
        targetLandscape: Boolean,
        smallestScreenWidthDp: Int,
    ): Boolean {
        return if (targetLandscape) {
            !currentIsLandscape
        } else {
            currentIsLandscape && !isTabletOrUnfolded(smallestScreenWidthDp)
        }
    }
}
