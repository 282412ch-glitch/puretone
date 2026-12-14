<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    open: boolean;
    enterDurationMs?: number;
    leaveDurationMs?: number;
  }>(),
  {
    enterDurationMs: 220,
    leaveDurationMs: 180,
  },
);

const cleanupMap = new WeakMap<Element, () => void>();

function clearPending(el: Element) {
  const fn = cleanupMap.get(el);
  if (fn) {
    fn();
    cleanupMap.delete(el);
  }
}

function resetStyles(el: HTMLElement) {
  el.style.height = '';
  el.style.overflow = '';
  el.style.transition = '';
}

function waitHeightTransition(el: HTMLElement, durationMs: number, done: () => void) {
  clearPending(el);
  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    el.removeEventListener('transitionend', onEnd);
    clearTimeout(timer);
    cleanupMap.delete(el);
    done();
  };
  const onEnd = (ev: TransitionEvent) => {
    if (ev.target === el && ev.propertyName === 'height') {
      finish();
    }
  };
  el.addEventListener('transitionend', onEnd);
  const timer = setTimeout(finish, durationMs + 50);
  cleanupMap.set(el, () => {
    settled = true;
    el.removeEventListener('transitionend', onEnd);
    clearTimeout(timer);
  });
}

function onBeforeEnter(rawEl: Element) {
  const el = rawEl as HTMLElement;
  clearPending(el);
  el.style.overflow = 'hidden';
  el.style.transition = '';
  el.style.height = '0px';
}

function onEnter(rawEl: Element, done: () => void) {
  const el = rawEl as HTMLElement;
  const targetHeight = el.scrollHeight;
  if (targetHeight <= 0) {
    done();
    return;
  }
  void el.offsetHeight;
  el.style.transition = `height ${props.enterDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
  el.style.height = `${targetHeight}px`;
  waitHeightTransition(el, props.enterDurationMs, done);
}

function onAfterEnter(rawEl: Element) {
  const el = rawEl as HTMLElement;
  clearPending(el);
  resetStyles(el);
}

function onBeforeLeave(rawEl: Element) {
  const el = rawEl as HTMLElement;
  clearPending(el);
  el.style.overflow = 'hidden';
  el.style.transition = '';
  el.style.height = `${el.scrollHeight}px`;
}

function onLeave(rawEl: Element, done: () => void) {
  const el = rawEl as HTMLElement;
  if (el.scrollHeight <= 0) {
    done();
    return;
  }
  void el.offsetHeight;
  el.style.transition = `height ${props.leaveDurationMs}ms cubic-bezier(0.32, 0.72, 0, 1)`;
  el.style.height = '0px';
  waitHeightTransition(el, props.leaveDurationMs, done);
}

function onAfterLeave(rawEl: Element) {
  const el = rawEl as HTMLElement;
  clearPending(el);
  resetStyles(el);
}
</script>

<template>
  <Transition
    :css="false"
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @after-enter="onAfterEnter"
    @enter-cancelled="onAfterEnter"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="onAfterLeave"
    @leave-cancelled="onAfterLeave"
  >
    <div v-if="open" class="sc-collapse-wrap" data-smooth-collapse>
      <slot />
    </div>
  </Transition>
</template>

<style scoped>
.sc-collapse-wrap {
  min-width: 0;
}
</style>
