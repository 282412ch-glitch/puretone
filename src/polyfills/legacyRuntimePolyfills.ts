/**
 * Lightweight zero-dependency runtime polyfills for legacy Android 6-9 TV & Car WebViews
 * (Chromium 55-79) so modern utility APIs never throw ReferenceError / TypeError at boot.
 */
(function installLegacyWebViewPolyfills() {
  const root: Record<string, any> =
    typeof globalThis !== 'undefined'
      ? (globalThis as Record<string, any>)
      : typeof window !== 'undefined'
        ? (window as unknown as Record<string, any>)
        : typeof self !== 'undefined'
          ? (self as unknown as Record<string, any>)
          : {};

  if (typeof root.globalThis === 'undefined') {
    root.globalThis = root;
  }

  if (typeof Object.hasOwn !== 'function') {
    Object.defineProperty(Object, 'hasOwn', {
      configurable: true,
      writable: true,
      value(obj: object, prop: PropertyKey) {
        return Object.prototype.hasOwnProperty.call(obj, prop);
      },
    });
  }

  if (typeof Object.fromEntries !== 'function') {
    Object.defineProperty(Object, 'fromEntries', {
      configurable: true,
      writable: true,
      value(entries: Iterable<[PropertyKey, unknown]>) {
        const res: Record<PropertyKey, unknown> = {};
        if (entries) {
          for (const pair of entries) {
            if (pair && pair.length >= 2) {
              res[pair[0]] = pair[1];
            }
          }
        }
        return res;
      },
    });
  }

  if (typeof Array.prototype.at !== 'function') {
    Object.defineProperty(Array.prototype, 'at', {
      configurable: true,
      writable: true,
      value(this: unknown[], index: number) {
        const len = this.length >>> 0;
        const rel = Math.trunc(Number(index)) || 0;
        const k = rel >= 0 ? rel : len + rel;
        return k >= 0 && k < len ? this[k] : undefined;
      },
    });
  }

  if (typeof String.prototype.replaceAll !== 'function') {
    Object.defineProperty(String.prototype, 'replaceAll', {
      configurable: true,
      writable: true,
      value(this: string, search: string | RegExp, replacement: string | ((...args: any[]) => string)) {
        if (search instanceof RegExp) {
          if (!search.global) {
            throw new TypeError('String.prototype.replaceAll called with a non-global RegExp argument');
          }
          return this.replace(search, replacement as any);
        }
        const needle = String(search);
        if (!needle) {
          return this.split('').join(typeof replacement === 'function' ? replacement('', 0, this) : String(replacement));
        }
        if (typeof replacement === 'function') {
          return this.replace(new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), replacement);
        }
        return this.split(needle).join(String(replacement));
      },
    });
  }

  if (typeof Promise.allSettled !== 'function') {
    Promise.allSettled = function allSettled(promises: Iterable<unknown>) {
      return Promise.all(
        Array.from(promises).map((p) =>
          Promise.resolve(p).then(
            (value) => ({ status: 'fulfilled' as const, value }),
            (reason) => ({ status: 'rejected' as const, reason }),
          ),
        ),
      );
    } as typeof Promise.allSettled;
  }

  if (typeof root.queueMicrotask !== 'function') {
    root.queueMicrotask = (cb: () => void) => {
      Promise.resolve()
        .then(cb)
        .catch((err) => {
          setTimeout(() => {
            throw err;
          }, 0);
        });
    };
  }

  // Chromium 55-63 lacks ResizeObserver; provide a safe non-crashing shim backed by window resize
  if (typeof root.ResizeObserver === 'undefined' && typeof window !== 'undefined') {
    class LegacyResizeObserverShim {
      private cb: (entries: any[], observer: any) => void;
      private targets = new Set<Element>();
      private onWinResize = () => {
        if (!this.targets.size) return;
        const entries = Array.from(this.targets).map((target) => ({
          target,
          contentRect: target.getBoundingClientRect(),
        }));
        try {
          this.cb(entries, this);
        } catch {
          // ignore callback errors in legacy shim
        }
      };

      constructor(cb: (entries: any[], observer: any) => void) {
        this.cb = cb;
      }

      observe(target: Element) {
        if (!this.targets.size) {
          window.addEventListener('resize', this.onWinResize, { passive: true });
        }
        this.targets.add(target);
        setTimeout(() => this.onWinResize(), 32);
      }

      unobserve(target: Element) {
        this.targets.delete(target);
        if (!this.targets.size) {
          window.removeEventListener('resize', this.onWinResize);
        }
      }

      disconnect() {
        this.targets.clear();
        window.removeEventListener('resize', this.onWinResize);
      }
    }
    root.ResizeObserver = LegacyResizeObserverShim;
  }

  // Chromium 55-65 lacks AbortController
  if (typeof root.AbortController === 'undefined') {
    class LegacyAbortController {
      signal: { aborted: boolean; onabort: (() => void) | null; addEventListener: (t: string, fn: () => void) => void; removeEventListener: (t: string, fn: () => void) => void };
      private listeners = new Set<() => void>();
      constructor() {
        this.signal = {
          aborted: false,
          onabort: null,
          addEventListener: (_t, fn) => this.listeners.add(fn),
          removeEventListener: (_t, fn) => this.listeners.delete(fn),
        };
      }
      abort() {
        if (this.signal.aborted) return;
        this.signal.aborted = true;
        if (typeof this.signal.onabort === 'function') this.signal.onabort();
        this.listeners.forEach((fn) => {
          try {
            fn();
          } catch {
            // ignore
          }
        });
      }
    }
    root.AbortController = LegacyAbortController;
  }
})();
