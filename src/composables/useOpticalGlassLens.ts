import { onBeforeUnmount, watch, type Ref } from 'vue';
import { useSettingsStore } from '@/stores/settings';
import {
  attachOpticalGlassLens,
  type AttachedOpticalGlassLens,
  type OpticalGlassLensOptions,
} from '@/utils/liquidGlassLens';

/**
 * Vue composable that mounts `0kzh/glisse` Snell optical refraction + 1.22px directional specular
 * rim onto a floating glass capsule element, automatically re-tuning when theme or glass preset
 * changes and cleaning up on unmount.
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
    [elRef, () => settings.liquidGlassPreset, () => settings.isDark],
    ([el, preset, isDark]) => {
      if (!el) {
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
