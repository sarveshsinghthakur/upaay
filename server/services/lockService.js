const Redis = require('ioredis');

class LockService {
  constructor() {
    this.redis = null;
    this.connected = false;
    // In-memory fallback when Redis is unavailable
    this.memoryLocks = new Map();

    this._initRedis();
  }

  _initRedis() {
    try {
      this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => {
          if (times > 3) {
            console.warn('Redis: Max retries reached, falling back to in-memory locking');
            return null; // Stop retrying
          }
          return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
        enableOfflineQueue: false,
      });

      this.redis
        .connect()
        .then(() => {
          this.connected = true;
          console.log('Redis connected - using distributed locking');
        })
        .catch(() => {
          this.connected = false;
          console.warn('Redis unavailable - using in-memory locking fallback');
        });

      this.redis.on('error', () => {
        if (this.connected) {
          this.connected = false;
          console.warn('Redis connection lost - switching to in-memory locking');
        }
      });

      this.redis.on('connect', () => {
        this.connected = true;
        console.log('Redis reconnected - using distributed locking');
      });
    } catch (err) {
      this.connected = false;
      console.warn('Redis initialization failed - using in-memory locking fallback');
    }
  }

  _getLockKey(showId, seatId) {
    return `seat_lock:${showId}:${seatId}`;
  }

  /**
   * Acquire a lock on a seat for a given show.
   * Lock expires after 300 seconds (5 minutes).
   * @returns {boolean} true if lock acquired, false otherwise
   */
  async acquireLock(showId, seatId, lockValue, ttlSeconds = 300) {
    const key = this._getLockKey(showId, seatId);

    if (this.connected) {
      try {
        // SET key value NX EX ttl — atomic set-if-not-exists with expiry
        const result = await this.redis.set(key, lockValue, 'EX', ttlSeconds, 'NX');
        return result === 'OK';
      } catch (err) {
        console.error('Redis lock acquire error, falling back to memory:', err.message);
        return this._memoryAcquire(key, lockValue, ttlSeconds);
      }
    }

    return this._memoryAcquire(key, lockValue, ttlSeconds);
  }

  /**
   * Release a lock only if it still belongs to the caller (compare lockValue).
   * @returns {boolean} true if released, false otherwise
   */
  async releaseLock(showId, seatId, lockValue) {
    const key = this._getLockKey(showId, seatId);

    if (this.connected) {
      try {
        // Lua script for atomic compare-and-delete
        const script = `
          if redis.call("get", KEYS[1]) == ARGV[1] then
            return redis.call("del", KEYS[1])
          else
            return 0
          end
        `;
        const result = await this.redis.eval(script, 1, key, lockValue);
        return result === 1;
      } catch (err) {
        console.error('Redis lock release error, falling back to memory:', err.message);
        return this._memoryRelease(key, lockValue);
      }
    }

    return this._memoryRelease(key, lockValue);
  }

  /**
   * Acquire multiple seat locks atomically (all-or-nothing).
   * @returns {{ success: boolean, failedSeats: string[] }}
   */
  async acquireMultipleLocks(showId, seatIds, lockValue, ttlSeconds = 300) {
    const failedSeats = [];
    const acquiredSeats = [];

    for (const seatId of seatIds) {
      const acquired = await this.acquireLock(showId, seatId, lockValue, ttlSeconds);
      if (acquired) {
        acquiredSeats.push(seatId);
      } else {
        failedSeats.push(seatId);
      }
    }

    // If any seat failed, rollback all acquired locks
    if (failedSeats.length > 0) {
      for (const seatId of acquiredSeats) {
        await this.releaseLock(showId, seatId, lockValue);
      }
      return { success: false, failedSeats };
    }

    return { success: true, failedSeats: [] };
  }

  /**
   * Release multiple seat locks.
   */
  async releaseMultipleLocks(showId, seatIds, lockValue) {
    for (const seatId of seatIds) {
      await this.releaseLock(showId, seatId, lockValue);
    }
  }

  // ───── In-memory fallback methods ─────

  _memoryAcquire(key, lockValue, ttlSeconds) {
    const existing = this.memoryLocks.get(key);

    if (existing) {
      // Check if the existing lock has expired
      if (Date.now() < existing.expiresAt) {
        return false; // Lock still held
      }
      // Lock expired, remove it
      this.memoryLocks.delete(key);
    }

    this.memoryLocks.set(key, {
      value: lockValue,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });

    return true;
  }

  _memoryRelease(key, lockValue) {
    const existing = this.memoryLocks.get(key);
    if (existing && existing.value === lockValue) {
      this.memoryLocks.delete(key);
      return true;
    }
    return false;
  }

  /**
   * Cleanup expired in-memory locks periodically.
   */
  startCleanup(intervalMs = 60000) {
    this._cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, lock] of this.memoryLocks.entries()) {
        if (now >= lock.expiresAt) {
          this.memoryLocks.delete(key);
        }
      }
    }, intervalMs);
  }

  stopCleanup() {
    if (this._cleanupInterval) {
      clearInterval(this._cleanupInterval);
    }
  }
}

// Export a singleton instance
module.exports = new LockService();
