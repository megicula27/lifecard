const DB_NAME = "lifecard";
const STORE = "keys";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(request.result);
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function saveMasterKey(key: CryptoKey): Promise<void> {
  await run("readwrite", (store) => store.put(key, "master"));
}

export async function loadMasterKey(): Promise<CryptoKey | null> {
  const key = await run<CryptoKey | undefined>("readonly", (store) =>
    store.get("master"),
  );
  return key ?? null;
}

export async function clearMasterKey(): Promise<void> {
  await run("readwrite", (store) => store.delete("master"));
}
