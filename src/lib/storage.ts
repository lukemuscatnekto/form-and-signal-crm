import { openDB, type IDBPDatabase } from 'idb'
import { INDEXED_DB_NAME, INDEXED_DB_STORE } from './constants'

let dbPromise: Promise<IDBPDatabase> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(INDEXED_DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(INDEXED_DB_STORE)) {
          db.createObjectStore(INDEXED_DB_STORE)
        }
      },
    })
  }
  return dbPromise
}

export async function saveAsset(key: string, data: string): Promise<void> {
  const db = await getDB()
  await db.put(INDEXED_DB_STORE, data, key)
}

export async function getAsset(key: string): Promise<string | undefined> {
  const db = await getDB()
  return db.get(INDEXED_DB_STORE, key)
}

export async function deleteAsset(key: string): Promise<void> {
  const db = await getDB()
  await db.delete(INDEXED_DB_STORE, key)
}

export async function getStorageUsage(): Promise<{ localStorage: number; indexedDB: number }> {
  let localStorageSize = 0
  for (const key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      localStorageSize += localStorage.getItem(key)?.length ?? 0
    }
  }

  let indexedDBSize = 0
  try {
    const db = await getDB()
    const keys = await db.getAllKeys(INDEXED_DB_STORE)
    for (const key of keys) {
      const val = await db.get(INDEXED_DB_STORE, key)
      if (typeof val === 'string') indexedDBSize += val.length
    }
  } catch {
    // ignore
  }

  return { localStorage: localStorageSize, indexedDB: indexedDBSize }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
