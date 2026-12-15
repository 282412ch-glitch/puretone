import { onBeforeUnmount, watch, type Ref } from 'vue';
import { useSettingsStore } from '@/stores/settings';
import {
  attachOpticalGlassLens,
  type AttachedOpticalGlassLens,
  type OpticalGlassLensOptions,
} from '@/utils/liquidGlassLens';

/**
 * Vue composable that optionally mounts `0kzh/glisse` Snell optical refraction + 1.22px directional
 * specular rim onto a floating glass capsule element.
 *
 * Performance Guard (v2.8.4-beta.1):
 * Real-time SVG `<feDisplacementMap>` forces full framebuffer readbacks on Android WebView every
 * scroll frame. By default (`enableOpticalGlassRefraction = false`), capsules render via pure GPU
 * hardware-composited specular CSS glass at locked 90/120fps with zero SVG filter overhead.
 * Flagship users may opt into live optical refraction in Settings.
 */
export function useOpticalGlassLens(
  elRef: Ref<HTMLElement | null>,
  variant: OpticalGlassLensOptions['variant'] = 'capsule',
  radius?: number,
): void {
  const settings = useSettingsStore();
  let handle: AttachedOpticalGlassLens | null = null;
  let boundEl: HTMLElement | null = null;

  const detach = () => {
    handle?.destroy();
    handle = null;
    boundEl = null;
  };

  watch(
    [
      elRef,
      () => settings.liquidGlassPreset,
      () => settings.isDark,
      () => settings.enableOpticalGlassRefraction,
    ],
    ([el, preset, isDark, opticalEnabled]) => {
      if (!el || !opticalEnabled) {
        detach();
        return;
      }
      const opts: OpticalGlassLensOptions = {
        preset,
        isDark,
        variant,
        radius,
      };
      if (boundEl !== el || !handle) {
        detach();
        boundEl = el;
        handle = attachOpticalGlassLens(el, opts);
      } else {
        handle.update(opts);
      }
    },
    { immediate: true, flush: 'post' },
  );

  onBeforeUnmount(() => {
    detach();
  });
}
