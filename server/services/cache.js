/**
 * Cache en memoria con TTL y deduplicación de promesas en vuelo.
 * Evita repetir consultas costosas a WMI / sistema operativo cuando llegan
 * múltiples peticiones simultáneas o dentro del periodo de validez.
 */
class TtlCache {
  constructor() {
    this.store = new Map();
    this.inFlight = new Map();
  }

  /**
   * Obtiene un valor cacheado o ejecuta `loader` si expiró o `forceRefresh` es true.
   * @param {string} key
   * @param {number} ttlMs
   * @param {() => Promise<any>} loader
   * @param {boolean} [forceRefresh=false]
   */
  async getOrLoad(key, ttlMs, loader, forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && ttlMs > 0) {
      const entry = this.store.get(key);
      if (entry && entry.expiresAt > now) {
        return entry.value;
      }
    }

    if (this.inFlight.has(key)) {
      return this.inFlight.get(key);
    }

    const promise = Promise.resolve()
      .then(() => loader())
      .then((value) => {
        if (ttlMs > 0) {
          this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
        }
        return value;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, promise);
    return promise;
  }

  invalidate(key) {
    if (key) {
      this.store.delete(key);
    } else {
      this.store.clear();
    }
  }
}

module.exports = new TtlCache();
