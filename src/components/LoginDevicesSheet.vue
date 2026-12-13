<script setup lang="ts">
import { ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import iconDevices from '@iconify/icons-tabler/devices';
import iconDeviceMobile from '@iconify/icons-tabler/device-mobile';
import iconDeviceDesktop from '@iconify/icons-tabler/device-desktop';
import iconRefresh from '@iconify/icons-tabler/refresh';
import iconLogout from '@iconify/icons-tabler/logout';
import iconX from '@iconify/icons-tabler/x';
import { kugouApi } from '@/services/kugou/kugouEngine';
import { useUiStore } from '@/stores/ui';
import { echoSystem } from '@/native/echoSystem';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

interface LoginDeviceRow {
  id: string;
  mid: string;
  deviceName: string;
  platform: string;
  appId: string;
  clientVer: string;
  tokenTag: string;
  loginTime: string;
  ip: string;
  isCurrent: boolean;
}

const ui = useUiStore();
const loading = ref(false);
const errorMsg = ref('');
const devices = ref<LoginDeviceRow[]>([]);
const kickingId = ref('');

async function loadDevices() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const res = await kugouApi.getLoginDevices();
    devices.value = res.devices;
  } catch (err: any) {
    errorMsg.value = err?.message || '获取登录设备列表失败，请稍后重试';
  } finally {
    loading.value = false;
  }
}

async function kickDevice(dev: LoginDeviceRow) {
  if (dev.isCurrent || kickingId.value) return;
  echoSystem.haptic('medium');
  kickingId.value = dev.id;
  try {
    const res = await kugouApi.kickLoginDevice({
      mid: dev.mid,
      tokenTag: dev.tokenTag,
      appId: dev.appId,
      clientVer: dev.clientVer,
    });
    if (res.ok) {
      devices.value = devices.value.filter((d) => d.id !== dev.id);
      echoSystem.haptic('success');
      ui.showToast(`已将「${dev.deviceName}」踢下线`);
    } else {
      ui.showToast(res.message || '下线失败，请稍后重试');
    }
  } finally {
    kickingId.value = '';
  }
}

function isDesktopDevice(dev: LoginDeviceRow): boolean {
  return /pc|win|mac|desktop|web|电脑/i.test(`${dev.deviceName} ${dev.platform}`);
}

watch(
  () => props.open,
  (val) => {
    if (val) void loadDevices();
  },
  { immediate: true },
);
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[130] bg-black/45 backdrop-blur-xs flex items-end md:items-center justify-center"
        data-login-devices-sheet
        @click.self="emit('close')"
      >
        <div
          class="w-full md:max-w-[460px] max-h-[80vh] rounded-t-[26px] md:rounded-[22px] bg-[var(--bg-elevated)] border border-[var(--hairline)] shadow-2xl flex flex-col overflow-hidden pb-[var(--safe-bottom)] md:pb-0"
        >
          <!-- Header -->
          <div class="px-5 pt-4 pb-3 flex items-center justify-between border-b border-[var(--hairline)]">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-8 h-8 rounded-full bg-[var(--accent)]/12 am-accent-text flex items-center justify-center shrink-0">
                <Icon :icon="iconDevices" class="w-4.5 h-4.5" />
              </span>
              <div class="min-w-0">
                <h3 class="text-[16px] font-bold text-[var(--text-primary)] leading-tight m-0">
                  登录设备管理
                </h3>
                <p class="text-[11.5px] text-[var(--text-secondary)] m-0 mt-0.5">
                  查看当前酷狗账号在线设备并支持远程下线
                </p>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button
                type="button"
                class="w-8 h-8 rounded-full bg-transparent border-0 text-[var(--text-secondary)] flex items-center justify-center am-tap"
                :disabled="loading"
                aria-label="刷新设备列表"
                @click="loadDevices"
              >
                <Icon :icon="iconRefresh" class="w-4.5 h-4.5" :class="{ 'animate-spin': loading }" />
              </button>
              <button
                type="button"
                class="w-8 h-8 rounded-full bg-[var(--bg-subtle)] border-0 text-[var(--text-secondary)] flex items-center justify-center am-tap"
                aria-label="关闭"
                @click="emit('close')"
              >
                <Icon :icon="iconX" class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Body -->
          <div class="flex-1 overflow-y-auto px-4 py-3.5 space-y-2.5">
            <div v-if="loading && !devices.length" class="py-10 text-center text-[13px] text-[var(--text-secondary)]">
              正在查询在线设备…
            </div>

            <div
              v-else-if="errorMsg"
              class="rounded-2xl bg-[var(--bg-subtle)]/70 p-4 text-center space-y-2.5"
            >
              <div class="text-[13px] text-[var(--text-secondary)]">{{ errorMsg }}</div>
              <button
                type="button"
                class="h-8 px-4 rounded-full am-accent-bg text-[12.5px] font-semibold border-0 am-tap"
                @click="loadDevices"
              >
                重试
              </button>
            </div>

            <div
              v-else-if="!devices.length"
              class="py-10 text-center text-[13px] text-[var(--text-secondary)]"
            >
              暂无可显示的登录设备记录
            </div>

            <div
              v-else
              class="rounded-2xl bg-[var(--bg-card)] border border-[var(--hairline)] divide-y divide-[var(--hairline)] overflow-hidden"
            >
              <div
                v-for="dev in devices"
                :key="dev.id"
                class="px-3.5 py-3 flex items-center gap-3"
              >
                <span
                  class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  :class="dev.isCurrent ? 'bg-[#34c759]/14 text-[#34c759]' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'"
                >
                  <Icon :icon="isDesktopDevice(dev) ? iconDeviceDesktop : iconDeviceMobile" class="w-5 h-5" />
                </span>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                      {{ dev.deviceName }}
                    </span>
                    <span
                      v-if="dev.isCurrent"
                      class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#34c759]/14 text-[#34c759] shrink-0"
                    >
                      本机
                    </span>
                  </div>
                  <div class="text-[11.5px] text-[var(--text-secondary)] truncate mt-0.5 tabular-nums">
                    {{ [dev.platform, dev.loginTime, dev.ip].filter(Boolean).join(' · ') || '在线会话' }}
                  </div>
                </div>

                <button
                  v-if="!dev.isCurrent"
                  type="button"
                  class="h-7.5 px-3 rounded-full bg-[#ff3b30]/12 text-[#ff3b30] text-[12px] font-semibold border-0 inline-flex items-center gap-1 shrink-0 am-tap disabled:opacity-45"
                  :disabled="kickingId === dev.id"
                  @click="kickDevice(dev)"
                >
                  <Icon :icon="iconLogout" class="w-3.5 h-3.5" />
                  <span>{{ kickingId === dev.id ? '下线中' : '踢下线' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
