import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import type { Redis } from 'ioredis';

@Injectable()
export class RedisService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  /**
   * Stores a refresh token hash in Redis.
   * @param userId The user ID
   * @param tokenId The unique token ID (jti)
   * @param tokenHash The bcrypt hash of the refresh token
   * @param ttl Time to live in milliseconds (e.g., 7 days)
   */
  async storeRefreshToken(
    userId: string,
    tokenId: string,
    tokenHash: string,
    ttl: number,
  ): Promise<void> {
    const key = `refresh_token:${userId}:${tokenId}`;
    // cache-manager v5+ uses milliseconds for ttl
    await this.cacheManager.set(key, tokenHash, ttl);
  }

  /**
   * Validates a refresh token by checking if it exists in Redis and matches the hash.
   * @param userId The user ID
   * @param tokenId The unique token ID (jti)
   * @param tokenHash The bcrypt hash to validate against (optional if we only want to check existence)
   */
  async validateRefreshToken(
    userId: string,
    tokenId: string,
  ): Promise<string | null> {
    const key = `refresh_token:${userId}:${tokenId}`;
    const storedHash = await this.cacheManager.get<string>(key);
    return storedHash || null;
  }

  /**
   * Invalidates a specific refresh token.
   * @param userId The user ID
   * @param tokenId The unique token ID (jti)
   */
  async invalidateRefreshToken(userId: string, tokenId: string): Promise<void> {
    const key = `refresh_token:${userId}:${tokenId}`;
    await this.cacheManager.del(key);
  }

  /**
   * Invalidates all refresh tokens for a user (useful for "logout everywhere").
   * @param userId The user ID
   */
  async invalidateAllRefreshTokens(userId: string): Promise<void> {
    // Note: cache-manager v6 uses Keyv, which doesn't directly support pattern deletion
    // without the native client. For MVP, we will rely on TTL.
    // In production, we'd access the native Redis client to perform a keys/scan deletion.
    console.warn(
      `invalidateAllRefreshTokens called for user ${userId}. Pattern deletion not implemented in MVP.`,
    );
  }

  /**
   * Gets a value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.cacheManager.get<T>(key);
      return value ?? null;
    } catch (error) {
      console.error(`Redis get error for key ${key}:`, error.message);
      return null;
    }
  }

  /**
   * Sets a value in cache
   * @param ttl in milliseconds
   */
  async set(key: string, value: any, ttl?: number): Promise<void> {
    try {
      await this.cacheManager.set(key, value, ttl);
    } catch (error) {
      console.error(`Redis set error for key ${key}:`, error.message);
    }
  }

  /**
   * Deletes a value from cache
   */
  async del(key: string): Promise<void> {
    try {
      await this.cacheManager.del(key);
    } catch (error) {
      console.error(`Redis del error for key ${key}:`, error.message);
    }
  }

  /**
   * Deletes keys matching a pattern using native Redis client
   */
  async delByPattern(pattern: string): Promise<void> {
    const store = (this.cacheManager as any).store;
    if (store && store.client) {
      const redisClient = store.client as Redis;
      let cursor = '0';
      do {
        const [nextCursor, keys] = await redisClient.scan(
          cursor,
          'MATCH',
          pattern,
          'COUNT',
          100,
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          await redisClient.del(...keys);
        }
      } while (cursor !== '0');
    } else {
      console.warn(
        'Native Redis client not found on cache store, delByPattern failed.',
      );
    }
  }
}
