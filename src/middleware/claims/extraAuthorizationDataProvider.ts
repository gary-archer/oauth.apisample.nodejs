import {inject, injectable} from 'inversify';
import type {JWTPayload} from 'jose';
import type {Response} from 'express';
import {UserRepository} from '../../logic/repositories/userRepository.js';
import {ClaimsReader} from './claimsReader.js';
import {CustomClaimNames} from './customClaimNames.js';
import {ExtraAuthorizationData} from './extraAuthorizationData.js';

/*
 * Add extra authorization values that you cannot, or do not want to, manage in the authorization server
 */
@injectable()
export class ExtraAuthorizationDataProvider {

    private readonly userRepository: UserRepository;

    public constructor(@inject(UserRepository) userRepository: UserRepository) {
        this.userRepository = userRepository;
    }

    /*
     * Get extra values from the API's own data
     */
    public async get(jwtClaims: JWTPayload, _response: Response): Promise<ExtraAuthorizationData> {

        const managerId = ClaimsReader.getStringClaim(jwtClaims, CustomClaimNames.managerId);
        return this.userRepository.getUserInfoForManagerId(managerId);
    }
}
