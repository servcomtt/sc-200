'use strict';

/**
 * Caching utility for the LMS server.
 *
 * Supports two backends:
 *   - In-memory (default, zero-config) — suitable for single-instance deployment
 *   - Redis (optional) — suitable for multi-instance deployment
 *
 * Usage:
 *   const cache = require('../utils/cache');
 *   const value = await cache.get('key');
 *   await cache.set('key', value, 60);  // 60 seconds TTL
 *   await cache.invalidate('courses:*');  // pattern-based invalidation
 */

const config = require('./config');

// ── Redis support (optional) ──────────────────────────────────────────────────

let redisClient = null;
let redisReady = false;

async function initRedis() {
  if (!config.REDIS_URL) {
    return false;
  }
  try {
    const { createClient } = require('redis');
    redisClient = createClient({ url: config.REDIS_URL });
    redisClient.on('error', (err) => {
      console.warn('[CACHE] Redis error:', err.message);
      redisReady = false;
    });
    await redisClient.connect();
    redisReady = true;
    console.log('[CACHE] Redis connected at', config.REDIS_URL);
    return true;
  } catch (err) {
    console.warn('[CACHE] Redis unavailable, falling back to in-memory:', err.message);
    redisReady = false;
    return false;
  }
}

// ── In-memory store ───────────────────────────────────────────────────────────

class MemoryCache {
  constructor({ maxSize = 1000, defaultTtlSeconds = 300 } = {}) {
    this._store = new Map();
    this._maxSize = maxSize;
    this._defaultTtl = (defaultTtlSeconds || 300) * 1000; // ms
    this._hits = 0;
    this._misses = 0;
    // Cleanup expired entries every 2 minutes
    this._timer = setInterval(() => this._cleanup(), 2 * 60 * 1000);
    if (this._timer.unref) this._timer.unref();
  }

  async get(key) {
    const entry = this._store.get(key);
    if (!entry) {
      this._misses++;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this._store.delete(key);
      this._misses++;
      return null;
    }
    this._hits++;
    return entry.value;
  }

  async set(key, value, ttlSeconds) {
    // Evict oldest if at capacity
    if (this._store.size >= this._maxSize && !this._store.has(key)) {
      const oldestKey = this._store.keys().next().value;
      this._store.delete(oldestKey);
    }
    const ttl = (ttlSeconds || this._defaultTtl / 1000) * 1000;
    this._store.set(key, { value, expiresAt: Date.now() + ttl });
  }

  async del(key) {
    this._store.delete(key);
  }

  async invalidate(pattern) {
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    for (const key of this._store.keys()) {
      if (regex.test(key)) {
        this._store.delete(key);
      }
    }
  }

  async clear() {
    this._store.clear();
  }

  _cleanup() {
    const now = Date.now();
    for (const [key, entry] of this._store) {
      if (now > entry.expiresAt) {
        this._store.delete(key);
      }
    }
  }

  get stats() {
    return {
      hits: this._hits,
      misses: this._misses,
      size: this._store.size,
      maxSize: this._maxSize,
      hitRate: this._hits + this._misses > 0
        ? (this._hits / (this._hits + this._misses) * 100).toFixed(1) + '%'
        : '0%',
    };
  }

  destroy() {
    if (this._timer) clearInterval(this._timer);
    this._store.clear();
  }
}

// ── Redis cache wrapper ───────────────────────────────────────────────────────

class RedisCache {
  async get(key) {
    if (!redisReady || !redisClient) return null;
    try {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (err) {
      console.warn('[CACHE] Redis GET error:', err.message);
      return null;
    }
  }

  async set(key, value, ttlSeconds) {
    if (!redisReady || !redisClient) return;
    try {
      const ttl = ttlSeconds || 300;
      await redisClient.setEx(key, ttl, JSON.stringify(value));
    } catch (err) {
      console.warn('[CACHE] Redis SET error:', err.message);
    }
  }

  async del(key) {
    if (!redisReady || !redisClient) return;
    try {
      await redisClient.del(key);
    } catch (err) {
      console.warn('[CACHE] Redis DEL error:', err.message);
    }
  }

  async invalidate(pattern) {
    if (!redisReady || !redisClient) return;
    try {
      const cursor = '0';
      const regex = new RegExp(pattern.replace(/\*/g, '.*'));
      for (let c = cursor; c !== '0' || c === '0'; ) {
        const result = await redisClient.scan(c, { MATCH: pattern, COUNT: 100 });
        c = result.cursor;
        for (const key of result.keys) {
          if (regex.test(key)) {
            await redisClient.del(key);
          }
        }
        if (c === '0') break;
      }
    } catch (err) {
      console.warn('[CACHE] Redis invalidate error:', err.message);
    }
  }

  async clear() {
    if (!redisReady || !redisClient) return;
    try {
      await redisClient.flushDb();
    } catch (err) {
      console.warn('[CACHE] Redis clear error:', err.message);
    }
  }

  get stats() {
    return { backend: 'redis', connected: redisReady };
  }
}

// ── Unified cache instance ────────────────────────────────────────────────────

/** @type {MemoryCache|RedisCache|null} */
let cacheInstance = null;

/**
 * Initialize the cache backend.
 * @returns {Promise<MemoryCache|RedisCache>}
 */
async function initCache() {
  const useRedis = config.REDIS_URL && await initRedis();
  if (useRedis) {
    cacheInstance = new RedisCache();
  } else {
    const maxTtl = parseInt(process.env.CACHE_TTL_SECONDS || '300', 10);
    const maxSize = parseInt(process.env.CACHE_MAX_SIZE || '1000', 10);
    cacheInstance = new MemoryCache({ maxTtlSeconds: maxTtl, maxSize });
    console.log('[CACHE] Using in-memory cache (maxSize:', maxSize + ', defaultTTL:', maxTtl + 's)');
  }
  return cacheInstance;
}

/**
 * Get the cache instance. Initializes if needed.
 * @returns {MemoryCache|RedisCache}
 */
function getCache() {
  if (!cacheInstance) {
    // Lazy init for sync access — will be in-memory default
    const maxTtl = parseInt(process.env.CACHE_TTL_SECONDS || '300', 10);
    const maxSize = parseInt(process.env.CACHE_MAX_SIZE || '1000', 10);
    cacheInstance = new MemoryCache({ maxTtlSeconds: maxTtl, maxSize });
  }
  return cacheInstance;
}

/**
 * Cache middleware factory for Express routes.
 * Caches GET responses by route + query params.
 *
 * @param {number} ttlSeconds - Time to live in seconds
 * @param {Function} keyFn - Optional custom key function (req) => string
 * @returns {Function} Express middleware
 */
function cacheMiddleware(ttlSeconds, keyFn) {
  return async (req, res, next) => {
    if (req.method !== 'GET') return next();

    const cache = getCache();
    const key = keyFn
      ? keyFn(req)
      : `route:${req.originalUrl}`;

    try {
      const cached = await cache.get(key);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return res.json(cached);
      }
    } catch (err) {
      // Cache read failure — proceed to handler
      console.warn('[CACHE] Read error:', err.message);
    }

    // Intercept res.json to cache the response
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      cache.set(key, data, ttlSeconds).catch(() => {});
      res.set('X-Cache', 'MISS');
      return originalJson(data);
    };

    next();
  };
}

module.exports = {
  MemoryCache,
  RedisCache,
  initCache,
  getCache,
  cacheMiddleware,
  initRedis,
};
