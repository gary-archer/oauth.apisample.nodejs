import type {Request, Response} from 'express';
import {inject, injectable} from 'inversify';
import {createHash} from 'node:crypto';
import {AuthorizationCache} from '../claims/authorizationCache.js';
import {ClaimsPrincipal} from '../claims/claimsPrincipal.js';
import {ExtraAuthorizationDataProvider} from '../claims/extraAuthorizationDataProvider.js';
import {ErrorFactory} from '../errors/errorFactory.js';
import {AccessTokenValidator} from './accessTokenValidator.js';
import {BearerToken} from './bearerToken.js';

/*
 * A generic algorithm to process access tokens and customize the claims principal
 */
@injectable()
export class OAuthFilter {

    private readonly cache: AuthorizationCache;
    private readonly accessTokenValidator: AccessTokenValidator;
    private readonly authorizationDataProvider: ExtraAuthorizationDataProvider;

    public constructor(
        @inject(AuthorizationCache) cache: AuthorizationCache,
        @inject(AccessTokenValidator) accessTokenValidator: AccessTokenValidator,
        @inject(ExtraAuthorizationDataProvider) authorizationDataProvider: ExtraAuthorizationDataProvider) {

        this.cache = cache;
        this.accessTokenValidator = accessTokenValidator;
        this.authorizationDataProvider = authorizationDataProvider;
    }

    /*
     * Do the token validation and look up extra authorization values
     */
    public async execute(request: Request, response: Response): Promise<ClaimsPrincipal> {

        // First read the access token
        const accessToken = BearerToken.read(request);
        if (!accessToken) {
            throw ErrorFactory.createClient401Error('No access token was supplied in the bearer header');
        }

        // Validate the JWT access token on every API request, in a zero trust manner
        const jwtClaims = await this.accessTokenValidator.execute(accessToken);

        // Look up cached authorization values
        const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');
        let extraData = this.cache.getUserAttributes(accessTokenHash);
        if (extraData) {
            return new ClaimsPrincipal(jwtClaims, extraData);
        }

        // On the first request with a particular access token, look up extra authorization values
        extraData = await this.authorizationDataProvider.get(jwtClaims, response);
        this.cache.setUserAttributes(accessTokenHash, extraData, jwtClaims.exp || 0);

        // Return a useful claims principal for the API's authorization logic
        return new ClaimsPrincipal(jwtClaims, extraData);
    }
}
