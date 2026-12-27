import {injectable} from 'inversify';
import NodeCache from 'node-cache';
import {Logger} from 'winston';
import type {LoggerFactory} from '../logging/loggerFactory.js';
import {ExtraAuthorizationData} from './extraAuthorizationData.js';

/*
 * An in memory cache for extra authorization values, e.g. from secondary user records
 */
@injectable()
export class AuthorizationCache {

    private readonly cache: NodeCache;
    private readonly defaultTimeToLiveSeconds: number;
    private readonly debugLogger: Logger | null;

    /*
     * Set up a cache whose items get a default time to live of 15 minutes
     */
    public constructor(loggerFactory: LoggerFactory) {

        this.debugLogger = loggerFactory.getDebugLogger(AuthorizationCache.name);

        this.defaultTimeToLiveSeconds = 15 * 60;
        this.cache = new NodeCache({
            stdTTL: this.defaultTimeToLiveSeconds,
        });

        this.cache.on('expired', (key: string, _claims: ExtraAuthorizationData) => {
            this.debugLogger?.debug(`Expired item has been removed from the cache (hash: ${key})`);
        });
    }

    /*
     * Add an item to the cache and do not exceed the token's expiry or the configured time to live
     */
    public setUserAttributes(accessTokenHash: string, claims: ExtraAuthorizationData, exp: number): void {

        const epochSeconds = Math.floor((new Date().getTime()) / 1000);
        let secondsToCache = exp - epochSeconds;
        if (secondsToCache > 0) {

            if (secondsToCache > this.defaultTimeToLiveSeconds) {
                secondsToCache = this.defaultTimeToLiveSeconds;
            }

            this.debugLogger?.debug(
                `Adding item to cache for ${secondsToCache} seconds (hash: ${accessTokenHash})`);
            this.cache.set(accessTokenHash, claims, secondsToCache);
        }
    }

    /*
     * Get an item from the cache for this token's hash, or return null if not found
     */
    public getUserAttributes(accessTokenHash: string): ExtraAuthorizationData | null  {

        const claims = this.cache.get<ExtraAuthorizationData>(accessTokenHash);
        if (!claims) {
            return null;
        }

        this.debugLogger?.debug(`Found existing item in cache (hash: ${accessTokenHash})`);
        return claims;
    }
}
