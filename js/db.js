/* Tiny IndexedDB wrapper. Everything lives on the phone — nothing is sent anywhere. */
const DB = (() => {
  const NAME = "food-app-data";
  const VERSION = 2;
  const STORES = ["recipes", "photos", "meals", "checkins", "labs", "kv", "meds", "medlogs"];
  let dbp;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        STORES.forEach(s => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: "id" }); });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  }

  async function tx(store, mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction(store, mode);
      const s = t.objectStore(store);
      let result;
      Promise.resolve(fn(s)).then(r => { result = r; });
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }

  const req2p = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

  return {
    all: store => tx(store, "readonly", s => req2p(s.getAll())),
    get: (store, id) => tx(store, "readonly", s => req2p(s.get(id))),
    put: (store, obj) => tx(store, "readwrite", s => { s.put(obj); return obj; }),
    del: (store, id) => tx(store, "readwrite", s => { s.delete(id); }),
    clear: store => tx(store, "readwrite", s => { s.clear(); }),
    async getKV(key, fallback) { const r = await this.get("kv", key); return r ? r.value : fallback; },
    setKV(key, value) { return this.put("kv", { id: key, value }); },
    STORES
  };
})();

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
