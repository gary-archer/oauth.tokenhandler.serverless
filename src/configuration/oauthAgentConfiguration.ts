import type {OAuthAgentApiConfiguration} from './oauthAgentApiConfiguration';
import type {OAuthAgentClientConfiguration} from './oauthAgentClientConfiguration';

/*
 * A holder for OAuth Agent settings
 */
export interface OAuthAgentConfiguration {
    api: OAuthAgentApiConfiguration;
    client: OAuthAgentClientConfiguration;
}
