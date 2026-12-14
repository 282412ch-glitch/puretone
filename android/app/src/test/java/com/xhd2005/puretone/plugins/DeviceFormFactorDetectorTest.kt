package com.xhd2005.puretone.plugins

import android.content.pm.ActivityInfo
import android.content.res.Configuration
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DeviceFormFactorDetectorTest {

    private fun baseSignals() = DeviceFormFactorDetector.FormFactorSignals(
        uiModeType = Configuration.UI_MODE_TYPE_NORMAL,
        hasLeanbackFeature = false,
        hasLiveTvFeature = false,
        hasAutomotiveFeature = false,
        hasTouchscreen = true,
        hasTelephony = true,
        hasVibrator = true,
        hasBattery = true,
        isAcPlugged = false,
        smallestScreenWidthDp = 411,
        screenWidthDp = 411,
        screenHeightDp = 915,
        manufacturer = "Xiaomi",
        brand = "Redmi",
        model = "23049RAD8C",
    )

    @Test
    fun detectsAndroidTvByUiModeAndLeanback() {
        val byUiMode = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                uiModeType = Configuration.UI_MODE_TYPE_TELEVISION,
                hasTouchscreen = false,
                smallestScreenWidthDp = 540,
                screenWidthDp = 960,
                screenHeightDp = 540,
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_TV, byUiMode.formFactor)
        assertEquals(
            ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE,
            TabletOrientationPolicy.defaultOrientationFor(540, byUiMode.formFactor),
        )

        val byLeanback = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(hasLeanbackFeature = true, smallestScreenWidthDp = 540),
        )
        assertEquals(DeviceFormFactorDetector.FORM_TV, byLeanback.formFactor)
    }

    @Test
    fun detectsAndroidAutomotiveAndChineseCarHeadUnits() {
        val aaos = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                uiModeType = Configuration.UI_MODE_TYPE_CAR,
                hasAutomotiveFeature = true,
                screenWidthDp = 1280,
                screenHeightDp = 720,
                smallestScreenWidthDp = 720,
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_CAR, aaos.formFactor)
        assertEquals(
            ActivityInfo.SCREEN_ORIENTATION_FULL_USER,
            TabletOrientationPolicy.defaultOrientationFor(720, aaos.formFactor),
        )

        val byd = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                manufacturer = "BYD",
                brand = "DiLink",
                model = "DiLink 4.0 Pad",
                screenWidthDp = 1280,
                screenHeightDp = 720,
                smallestScreenWidthDp = 720,
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_CAR, byd.formFactor)
        assertTrue(byd.reason.contains("byd"))

        val ultrawideHeadUnit = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                hasBattery = false,
                isAcPlugged = true,
                hasTelephony = false,
                hasVibrator = false,
                screenWidthDp = 1920,
                screenHeightDp = 720,
                smallestScreenWidthDp = 720,
                manufacturer = "Generic",
                brand = "Generic",
                model = "Cockpit",
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_CAR, ultrawideHeadUnit.formFactor)
        assertTrue(ultrawideHeadUnit.isUltraWide)
    }

    @Test
    fun detectsTabletAndPhoneCleanly() {
        val tablet = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                smallestScreenWidthDp = 768,
                screenWidthDp = 1024,
                screenHeightDp = 768,
                hasTelephony = false,
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_TABLET, tablet.formFactor)

        val phone = DeviceFormFactorDetector.detectFromSignals(baseSignals())
        assertEquals(DeviceFormFactorDetector.FORM_PHONE, phone.formFactor)
        assertEquals(
            ActivityInfo.SCREEN_ORIENTATION_PORTRAIT,
            TabletOrientationPolicy.defaultOrientationFor(411, phone.formFactor),
        )
    }

    @Test
    fun detectsChineseProjectorsOttBoxesAndAftermarketCarHeadUnits() {
        val xgimiProjector = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                hasTelephony = false,
                screenWidthDp = 960,
                screenHeightDp = 540,
                smallestScreenWidthDp = 540,
                manufacturer = "XGIMI",
                brand = "XGIMI",
                model = "RS 10 Pro",
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_TV, xgimiProjector.formFactor)
        assertTrue(xgimiProjector.reason.contains("xgimi"))

        val dangbeiBox = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                hasTelephony = false,
                screenWidthDp = 1280,
                screenHeightDp = 720,
                smallestScreenWidthDp = 720,
                manufacturer = "Dangbei",
                model = "H3S",
                hardware = "amlogic",
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_TV, dangbeiBox.formFactor)

        val aftermarketUis7862 = DeviceFormFactorDetector.detectFromSignals(
            baseSignals().copy(
                hasTelephony = false,
                screenWidthDp = 1280,
                screenHeightDp = 720,
                smallestScreenWidthDp = 720,
                manufacturer = "Topway",
                model = "TS10_UIS7862",
                board = "uis7862",
            ),
        )
        assertEquals(DeviceFormFactorDetector.FORM_CAR, aftermarketUis7862.formFactor)
    }
}
