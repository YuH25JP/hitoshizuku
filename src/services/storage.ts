import { Platform } from 'react-native';

/**
 * キー・バリュー型ローカルストレージの抽象インターフェース
 */
export interface KeyValueStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const memoryFallback = new Map<string, string>();

const memoryStorageAdapter: KeyValueStorageAdapter = {
  getItem: (key) => memoryFallback.get(key) ?? null,
  setItem: (key, value) => {
    memoryFallback.set(key, value);
  },
  removeItem: (key) => {
    memoryFallback.delete(key);
  },
};

function resolveDefaultAdapter(): KeyValueStorageAdapter {
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    try {
      // ネイティブ環境では expo-sqlite による同期 localStorage ポリフィルを有効化
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('expo-sqlite/localStorage/install');
    } catch {
      // テスト環境や未リンク環境ではメモリフォールバックへ移行
    }
  }

  if (
    typeof globalThis !== 'undefined' &&
    'localStorage' in globalThis &&
    globalThis.localStorage !== undefined &&
    typeof globalThis.localStorage.getItem === 'function' &&
    typeof globalThis.localStorage.setItem === 'function' &&
    typeof globalThis.localStorage.removeItem === 'function'
  ) {
    try {
      const probeKey = '__hitoshizuku_storage_probe__';
      globalThis.localStorage.setItem(probeKey, '1');
      const ok = globalThis.localStorage.getItem(probeKey) === '1';
      globalThis.localStorage.removeItem(probeKey);
      if (ok) {
        return globalThis.localStorage;
      }
    } catch {
      // ストレージ利用不可（プライベートブラウズやテスト環境等）はメモリフォールバックへ移行
    }
  }

  return memoryStorageAdapter;
}

type StorageListener = () => void;

const listeners = new Map<string, Set<StorageListener>>();
const snapshotCache = new Map<string, { raw: string | null; parsed: unknown }>();
let activeAdapter: KeyValueStorageAdapter | null = null;

function getAdapter(): KeyValueStorageAdapter {
  if (activeAdapter === null) {
    activeAdapter = resolveDefaultAdapter();
  }
  return activeAdapter;
}

function notifyListeners(key: string): void {
  listeners.get(key)?.forEach((listener) => listener());
}

/**
 * `useSyncExternalStore` と相性の良い参照安定キャッシュ付きローカルストレージサービス
 */
export const appStorage = {
  get<T>(key: string, defaultValue: T): T {
    try {
      const raw = getAdapter().getItem(key);
      if (raw === null) {
        return defaultValue;
      }

      const cached = snapshotCache.get(key);
      if (cached !== undefined && cached.raw === raw) {
        return cached.parsed as T;
      }

      const parsed = JSON.parse(raw) as T;
      snapshotCache.set(key, { raw, parsed });
      return parsed;
    } catch {
      return defaultValue;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      const raw = JSON.stringify(value);
      getAdapter().setItem(key, raw);
      snapshotCache.set(key, { raw, parsed: value });
      notifyListeners(key);
    } catch {
      // ストレージ容量超過等の例外時もアプリをクラッシュさせない
    }
  },

  remove(key: string): void {
    try {
      getAdapter().removeItem(key);
      snapshotCache.delete(key);
      notifyListeners(key);
    } catch {
      // ignore
    }
  },

  subscribe(key: string, listener: StorageListener): () => void {
    let keyListeners = listeners.get(key);
    if (keyListeners === undefined) {
      keyListeners = new Set();
      listeners.set(key, keyListeners);
    }
    keyListeners.add(listener);
    return () => {
      keyListeners?.delete(listener);
    };
  },
};
