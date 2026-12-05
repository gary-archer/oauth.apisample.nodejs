import type {ApiConfiguration} from './apiConfiguration.js';
import type {LoggingConfiguration} from './loggingConfiguration.js';
import type {OAuthConfiguration} from './oauthConfiguration.js';

/*
 * A holder for configuration settings
 */
export interface Configuration {

    api: ApiConfiguration;

    logging: LoggingConfiguration;

    oauth: OAuthConfiguration;
}
