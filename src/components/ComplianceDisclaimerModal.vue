<script lang="ts">
export const COMPLIANCE_ACCEPTED_KEY = 'compliance.accepted.v1';
export const COMPLIANCE_FAST_MIRROR_KEY = 'melune.compliance.fast.v1';

export interface ComplianceAcceptanceRecord {
  accepted?: boolean;
  acceptedVersion?: string;
  version?: string;
  acceptedAt?: number;
}

export function writeComplianceFastMirror(version: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const clean = String(version || '').trim().replace(/^v/i, '');
    if (clean) localStorage.setItem(COMPLIANCE_FAST_MIRROR_KEY, clean);
    else localStorage.removeItem(COMPLIANCE_FAST_MIRROR_KEY);
  } catch {
    // ignore storage errors
  }
}

export function hasComplianceFastMirror(currentVersion: string): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    const cleanCurrent = String(currentVersion || '').trim().replace(/^v/i, '');
    if (!cleanCurrent) return false;
    const stored = String(localStorage.getItem(COMPLIANCE_FAST_MIRROR_KEY) || '').trim().replace(/^v/i, '');
    return Boolean(stored && stored === cleanCurrent);
  } catch {
    return false;
  }
}

/**
 * Requires explicit user re-confirmation on first install AND after EVERY app version upgrade.
 */
export function shouldShowComplianceDisclaimer(
  record: ComplianceAcceptanceRecord | null | undefined,
  currentVersion: string,
): boolean {
  const cleanCurrent = String(currentVersion || '').trim().replace(/^v/i, '');
  if (!record || !record.accepted) return true;
  const acceptedVer = String(record.acceptedVersion || record.version || '')
    .trim()
    .replace(/^v/i, '');
  if (!acceptedVer) return true;
  return acceptedVer !== cleanCurrent;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useUiStore } from '@/stores/ui';
import { useI18n } from '@/i18n';
import { echoSystem } from '@/native/echoSystem';
import { APP_REPO_URL, FALLBACK_APP_VERSION, getCurrentAppVersion } from '@/services/update/updateService';
import PureToneMark from './PureToneMark.vue';

const props = withDefaults(
  defineProps<{
    isTvMode?: boolean;
  }>(),
  {
    isTvMode: false,
  },
);

const ui = useUiStore();
const { t } = useI18n();
const currentVersion = ref(FALLBACK_APP_VERSION);
const acceptBtnRef = ref<HTMLButtonElement | null>(null);

function isTvFocusMode(): boolean {
  if (props.isTvMode) return true;
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('is-tv-mode')) {
    return true;
  }
  return false;
}

function focusPrimaryAccept() {
  if (!isTvFocusMode()) return;
  void nextTick(() => {
    setTimeout(() => {
      if (isTvFocusMode()) {
        acceptBtnRef.value?.focus();
      }
    }, 60);
  });
}

let removeComplianceTvKeyListener: (() => void) | null = null;

function handleModalKeydown(ev: KeyboardEvent) {
  if (!ui.complianceModalOpen || ui.complianceAccepted) return;
  if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Select' || ev.keyCode === 23) {
    const active = document.activeElement;
    if (active && active.tagName === 'BUTTON' && active !== acceptBtnRef.value) {
      return;
    }
    ev.preventDefault();
    void acceptAndClose();
  }
}

function handleNativeTvKey(key: string) {
  if (!ui.complianceModalOpen || ui.complianceAccepted) return;
  if (key === 'Enter' || key === ' ') {
    void acceptAndClose();
  } else if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'ArrowLeft' || key === 'ArrowRight') {
    acceptBtnRef.value?.focus();
  }
}

watch(
  () => ui.complianceModalOpen,
  (open) => {
    if (open && !ui.complianceAccepted) {
      focusPrimaryAccept();
    }
  },
  { immediate: true },
);

onMounted(async () => {
  window.addEventListener('keydown', handleModalKeydown);
  removeComplianceTvKeyListener = await echoSystem.onTvKey(handleNativeTvKey);
  currentVersion.value = await getCurrentAppVersion();
  if (ui.complianceModalOpen && !ui.complianceAccepted) {
    focusPrimaryAccept();
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleModalKeydown);
  removeComplianceTvKeyListener?.();
  removeComplianceTvKeyListener = null;
});

const clauses = computed(() => [
  { title: t('compliance.c1.title'), body: t('compliance.c1.body') },
  { title: t('compliance.c2.title'), body: t('compliance.c2.body') },
  { title: t('compliance.c3.title'), body: t('compliance.c3.body') },
  { title: t('compliance.c4.title'), body: t('compliance.c4.body') },
  { title: t('compliance.c5.title'), body: t('compliance.c5.body') },
  { title: t('compliance.c6.title'), body: t('compliance.c6.body') },
  { title: t('compliance.c7.title'), body: t('compliance.c7.body') },
  { title: t('compliance.c8.title'), body: t('compliance.c8.body') },
]);

async function acceptAndClose() {
  echoSystem.haptic('success');
  const ver = currentVersion.value || (await getCurrentAppVersion());
  await echoSystem.kvSetJson(COMPLIANCE_ACCEPTED_KEY, {
    accepted: true,
    acceptedVersion: ver,
    version: ver,
    acceptedAt: Date.now(),
  } satisfies ComplianceAcceptanceRecord);
  writeComplianceFastMirror(ver);
  ui.complianceAccepted = true;
  ui.complianceModalOpen = false;
}

async function declineAndExit() {
  echoSystem.haptic('light');
  await echoSystem.exitApp();
}

function closeReview() {
  echoSystem.haptic('light');
  ui.complianceModalOpen = false;
}

async function openRepo() {
  echoSystem.haptic('light');
  await echoSystem.openExternalUrl(APP_REPO_URL);
}
</script>

<template>
  <Transition name="lg-dialog" appear>
    <div
      v-if="ui.complianceModalOpen"
      class="fixed inset-0 z-[105] flex items-center justify-center p-4 lg-scrim"
      @click="ui.complianceAccepted ? closeReview() : undefined"
    >
      <div
        class="lg-sheet-panel lg-dialog-card w-full max-w-md rounded-[28px] p-5 space-y-3.5"
        data-compliance-modal
        @click.stop
      >
        <div class="flex items-center gap-3">
          <PureToneMark :size="46" />
          <div class="min-w-0 flex-1">
            <h2 class="text-[17px] font-bold tracking-tight text-[var(--text-primary)] leading-snug">
              {{ t('compliance.title') }}
            </h2>
            <p class="text-[11.5px] text-[var(--text-secondary)] mt-0.5 leading-snug">
              {{ t('compliance.subtitle', { ver: currentVersion }) }}
            </p>
          </div>
        </div>

        <div
          class="rounded-[18px] bg-[var(--bg-card)] border border-[var(--hairline)] p-3.5 text-[12px] leading-relaxed text-[var(--text-secondary)] space-y-2.5 max-h-[50vh] am-scroll"
          style="contain: layout paint style; overscroll-behavior: contain"
        >
          <div v-for="(c, idx) in clauses" :key="idx" class="space-y-0.5">
            <div class="font-bold text-[var(--text-primary)]">{{ c.title }}</div>
            <p class="m-0">{{ c.body }}</p>
          </div>
        </div>

        <div v-if="ui.complianceAccepted" class="space-y-2" data-compliance-review-actions>
          <button
            type="button"
            class="w-full h-11 rounded-[14px] am-accent-bg text-[var(--accent-fg)] text-[14.5px] font-semibold border-0 am-tap shadow-sm"
            @click="closeReview"
          >
            {{ t('common.done') }}
          </button>
          <button
            type="button"
            class="w-full h-9 rounded-[12px] bg-[var(--bg-subtle)] border-0 text-[12px] font-semibold am-accent-text am-tap truncate"
            @click="openRepo"
          >
            {{ t('compliance.viewRepo') }}
          </button>
        </div>

        <div v-else class="space-y-2">
          <button
            ref="acceptBtnRef"
            type="button"
            class="compliance-focus-btn w-full h-11 rounded-[14px] am-accent-bg text-[var(--accent-fg)] text-[14.5px] font-semibold border-0 am-tap shadow-sm"
            data-compliance-accept
            @click="acceptAndClose"
          >
            {{ t('compliance.accept') }}
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              class="compliance-focus-btn h-9 rounded-[12px] bg-[var(--bg-subtle)] border-0 text-[12px] font-semibold text-[var(--text-secondary)] am-tap"
              @click="declineAndExit"
            >
              {{ t('compliance.declineExit') }}
            </button>
            <button
              type="button"
              class="compliance-focus-btn h-9 rounded-[12px] bg-transparent border-0 text-[12px] font-medium am-accent-text am-tap truncate"
              @click="openRepo"
            >
              {{ t('compliance.viewRepo') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.compliance-focus-btn:focus {
  outline: none;
}

.compliance-focus-btn:focus-visible {
  outline: 2.5px solid rgba(255, 255, 255, 0.9);
  outline-offset: 2px;
}

:global(html.is-tv-mode) .compliance-focus-btn:focus {
  outline: 3px solid rgba(255, 255, 255, 0.94);
  outline-offset: 3px;
}
</style>
