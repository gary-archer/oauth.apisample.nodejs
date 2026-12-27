import {ExtraAuthorizationData} from '../../middleware/claims/extraAuthorizationData.js';

/*
 * A repository that returns hard coded data, whereas a real implementation would use a database lookup
 */
export class UserRepository {

    /*
     * Given a manager ID, look up extra values from the API's secondary user record
     * This is a mock implementation, whereas a real API would use a database
     */
    public async getUserInfoForManagerId(managerId: string): Promise<ExtraAuthorizationData> {

        if (managerId === '20116') {

            // These values are used for the guestadmin@example.com user account
            return ExtraAuthorizationData.create('Global Manager', ['Europe', 'USA', 'Asia']);

        } else {

            // These values are used for the guestuser@example.com user account
            return ExtraAuthorizationData.create('Regional Manager', ['USA']);
        }
    }
}
