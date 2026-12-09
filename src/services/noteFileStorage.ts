const DB_NAME = 'classmate_personal_note_files_db';
const DB_VERSION = 1;
const STORE_NAME = 'note_files';
const LS_FALLBACK_PREFIX = 'classmate_note_file_fallback_';

export class StorageQuotaExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageQuotaExceededError';
  }
}

export interface StorageEstimateInfo {
  supported: boolean;
  usageBytes: number;
  quotaBytes: number;
  remainingBytes: number;
  usagePercent: number;
}

interface StoredNoteFileRecord {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  savedAt: string;
}

function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  if (err instanceof DOMException) {
    return (
      err.name === 'QuotaExceededError' ||
      err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err.code === 22 ||
      err.code === 1014
    );
  }
  if (typeof err === 'object' && 'name' in err) {
    const name = String((err as { name?: unknown }).name);
    return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED';
  }
  return false;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export const noteFileStorage = {
  async getStorageEstimate(): Promise<StorageEstimateInfo> {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.estimate === 'function'
    ) {
      try {
        const estimate = await navigator.storage.estimate();
        const usageBytes = estimate.usage ?? 0;
        const quotaBytes = estimate.quota ?? 0;
        const remainingBytes = Math.max(0, quotaBytes - usageBytes);
        const usagePercent =
          quotaBytes > 0 ? Math.min(100, Math.round((usageBytes / quotaBytes) * 1000) / 10) : 0;
        return {
          supported: quotaBytes > 0,
          usageBytes,
          quotaBytes,
          remainingBytes,
          usagePercent,
        };
      } catch {
        // fallback below
      }
    }

    return {
      supported: false,
      usageBytes: 0,
      quotaBytes: 0,
      remainingBytes: 0,
      usagePercent: 0,
    };
  },

  async saveFile(id: string, file: Blob, name: string, mimeType: string): Promise<void> {
    let db: IDBDatabase | null = null;
    try {
      db = await openDatabase();
    } catch {
      db = null;
    }

    if (db) {
      const openedDb = db;
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = openedDb.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          const record: StoredNoteFileRecord = {
            id,
            name,
            mimeType: mimeType || file.type || 'application/octet-stream',
            size: file.size,
            blob: file,
            savedAt: new Date().toISOString(),
          };
          store.put(record);
          tx.oncomplete = () => {
            openedDb.close();
            resolve();
          };
          tx.onerror = () => {
            const err = tx.error;
            openedDb.close();
            reject(err || new Error('Failed to save file'));
          };
          tx.onabort = () => {
            const err = tx.error;
            openedDb.close();
            reject(err || new Error('Transaction aborted while saving file'));
          };
        });
        return;
      } catch (err) {
        if (isQuotaError(err)) {
          throw new StorageQuotaExceededError(
            `Not enough browser storage space left to save "${name}" (${formatFileSize(file.size)}). Free up space by deleting older attachments.`
          );
        }
        throw err instanceof Error ? err : new Error(`Failed to save "${name}".`);
      }
    }

    // Fallback when IndexedDB is unavailable (e.g., restricted private mode)
    try {
      const dataUrl = await blobToDataUrl(file);
      localStorage.setItem(
        `${LS_FALLBACK_PREFIX}${id}`,
        JSON.stringify({ id, name, mimeType, size: file.size, dataUrl })
      );
    } catch (err) {
      if (isQuotaError(err)) {
        throw new StorageQuotaExceededError(
          `Browser storage is full and IndexedDB is unavailable in this browsing mode, so "${name}" (${formatFileSize(file.size)}) could not be saved.`
        );
      }
      throw new Error(`Could not save "${name}" in browser storage.`);
    }
  },

  async getFileBlob(id: string): Promise<Blob | null> {
    try {
      const db = await openDatabase();
      const record = await new Promise<StoredNoteFileRecord | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);
        req.onsuccess = () => {
          db.close();
          resolve(req.result as StoredNoteFileRecord | undefined);
        };
        req.onerror = () => {
          db.close();
          reject(req.error);
        };
      });
      if (record?.blob) {
        return record.blob;
      }
    } catch {
      // ignore and check fallback
    }

    try {
      const raw = localStorage.getItem(`${LS_FALLBACK_PREFIX}${id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { dataUrl?: string };
        if (parsed.dataUrl) {
          return dataUrlToBlob(parsed.dataUrl);
        }
      }
    } catch {
      // ignore
    }

    return null;
  },

  async deleteFile(id: string): Promise<void> {
    try {
      localStorage.removeItem(`${LS_FALLBACK_PREFIX}${id}`);
    } catch {
      // ignore
    }

    try {
      const db = await openDatabase();
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.delete(id);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      });
    } catch {
      // ignore
    }
  },

  async deleteFiles(ids: string[]): Promise<void> {
    if (!ids.length) return;
    await Promise.all(ids.map((id) => this.deleteFile(id)));
  },
};

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
