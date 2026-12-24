/** Test stand-in for the few Netlify Blobs calls the interview room uses. */
export function memoryStore() {
  const m = new Map();
  return {
    size: () => m.size,
    async setJSON(key, value, options) { if (options?.onlyIfNew && m.has(key)) return { modified: false }; m.set(key, JSON.stringify(value)); return { modified: true }; },
    async get(key) { const v = m.get(key); return v ? JSON.parse(v) : null; },
    async delete(key) { m.delete(key); },
  };
}
