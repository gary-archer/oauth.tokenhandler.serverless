import type {CookieConfiguration} from './cookieConfiguration';
import type {CorsConfiguration} from './corsConfiguration';
import type {HostConfiguration} from './hostConfiguration';
import type {LoggingConfiguration} from './loggingConfiguration';
import type {OAuthAgentConfiguration} from './oauthAgentConfiguration';
import type {ApiRouteConfiguration} from './apiRouteConfiguration';

/*
 * The overall configuration
 */
export interface Configuration {
    host: HostConfiguration;
    logging: LoggingConfiguration;
    cors: CorsConfiguration;
    cookie: CookieConfiguration;
    oauthAgent: OAuthAgentConfiguration;
    apiRoutes: ApiRouteConfiguration[];
}
