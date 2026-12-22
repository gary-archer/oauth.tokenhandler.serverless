import {type SetCookie, stringifySetCookie} from 'cookie';
import type {CookieConfiguration} from '../configuration/cookieConfiguration';
import {ErrorUtils} from '../errors/errorUtils';
import {CookieEncrypter} from '../utilities/cookieEncrypter';
import type {APIGatewayProxyExtendedEvent} from '../utilities/apiGatewayProxyExtendedEvent';
import {HeaderProcessor} from './headerProcessor';

const STATE_COOKIE   = 'state';
const ACCESS_COOKIE  = 'at';
const REFRESH_COOKIE = 'rt';
const ID_COOKIE      = 'id';

/*
 * A class to deal with cookie concerns
 */
export class CookieProcessor {

    private readonly configuration: CookieConfiguration;
    private readonly encrypter: CookieEncrypter;

    public constructor(configuration: CookieConfiguration) {

        this.configuration = configuration;
        this.encrypter = new CookieEncrypter(configuration);
    }

    /*
     * Write the state cookie object when a login starts
     */
    public writeStateCookie(data: any): string {

        const name = this.getCookieName(STATE_COOKIE);
        const value = this.encrypter.encryptCookie(JSON.stringify(data));
        return stringifySetCookie(this.getCookieOptions(STATE_COOKIE, name, value));
    }

    /*
     * Read the state cookie object when a login ends
     */
    public readStateCookie(event: APIGatewayProxyExtendedEvent): any {

        const name = this.getCookieName(STATE_COOKIE);
        const ciphertext = HeaderProcessor.readCookieValue(event, name);
        if (ciphertext) {

            const serialized = this.encrypter.decryptCookie(name, ciphertext);
            return JSON.parse(serialized);
        }

        return null;
    }

    /*
     * Write the refresh token cookie
     */
    public writeRefreshCookie(refreshToken: string): string {

        const name = this.getCookieName(REFRESH_COOKIE);
        const value = this.encrypter.encryptCookie(refreshToken);
        return stringifySetCookie(this.getCookieOptions(REFRESH_COOKIE, name, value));
    }

    /*
     * Read the refresh token from the cookie
     */
    public readRefreshCookie(event: APIGatewayProxyExtendedEvent): string | null {

        const name = this.getCookieName(REFRESH_COOKIE);
        const ciphertext = HeaderProcessor.readCookieValue(event, name);
        if (ciphertext) {
            return this.encrypter.decryptCookie(name, ciphertext);
        }

        return null;
    }

    /*
     * Write the access token cookie
     */
    public writeAccessCookie(accessToken: string): string {

        const name = this.getCookieName(ACCESS_COOKIE);
        const value = this.encrypter.encryptCookie(accessToken);
        return stringifySetCookie(this.getCookieOptions(ACCESS_COOKIE, name, value));
    }

    /*
     * Read the access token from the cookie
     */
    public readAccessCookie(event: APIGatewayProxyExtendedEvent): string | null {

        const name = this.getCookieName(ACCESS_COOKIE);
        const ciphertext = HeaderProcessor.readCookieValue(event, name);
        if (ciphertext) {
            return this.encrypter.decryptCookie(name, ciphertext);
        }

        return null;
    }

    /*
     * Write the ID token cookie
     */
    public writeIdCookie(idToken: string): string {

        const parts = idToken.split('.');
        if (parts.length !== 3) {
            throw ErrorUtils.createInvalidOAuthResponseError('An invalid ID token was received');

        }

        const name = this.getCookieName(ID_COOKIE);
        const value = this.encrypter.encryptCookie(parts[1]);
        return stringifySetCookie(this.getCookieOptions(ID_COOKIE, name, value));
    }

    /*
     * Read the ID token from the cookie
     */
    public readIdCookie(event: APIGatewayProxyExtendedEvent): string | null {

        const name = this.getCookieName(ID_COOKIE);
        const ciphertext = HeaderProcessor.readCookieValue(event, name);
        if (ciphertext) {
            return this.encrypter.decryptCookie(name, ciphertext);
        }

        return null;
    }

    /*
     * Get the cookie without reading it to detect whether logged in
     */
    public isLoggedIn(event: APIGatewayProxyExtendedEvent): boolean {
        const name = this.getCookieName(ID_COOKIE);
        const ciphertext = HeaderProcessor.readCookieValue(event, name);
        return !!ciphertext;
    }

    /*
     * Clear the temporary state cookie used during login
     */
    public expireStateCookie(): string {
        return stringifySetCookie(this.getExpireCookieOptions(STATE_COOKIE, this.getCookieName(STATE_COOKIE), ''));
    }

    /*
     * Clear all cookies when the user session expires
     */
    public expireAllCookies(): string[] {

        return [
            stringifySetCookie(this.getExpireCookieOptions(REFRESH_COOKIE, this.getCookieName(REFRESH_COOKIE), '')),
            stringifySetCookie(this.getExpireCookieOptions(ACCESS_COOKIE, this.getCookieName(ACCESS_COOKIE),  '')),
            stringifySetCookie(this.getExpireCookieOptions(ID_COOKIE, this.getCookieName(ID_COOKIE), '')),
        ];
    }

    /*
     * Return a cookie name from its type
     */
    private getCookieName(type: string) {
        return `${this.configuration.prefix}-${type}`;
    }

    /*
     * All cookies use largely identical options
     */
    private getCookieOptions(type: string, name: string, value: string): SetCookie {

        return {

            name,
            value,

            // The cookie cannot be read by Javascript code
            httpOnly: true,

            // The cookie should be sent over an HTTPS connection
            secure: true,

            // Set the cookie path
            path: this.getCookiePath(type),

            // Other domains cannot send the cookie
            sameSite: 'strict',
        };
    }

    /*
     * Calculate the path, depending on the type of cookie
     */
    private getCookiePath(type: string): string {

        if (type === STATE_COOKIE) {

            // The state cookie is restricted to login paths
            return '/oauth-agent/login';

        } else if (type === REFRESH_COOKIE) {

            // The refresh cookie is restricted to the refresh path
            return '/oauth-agent/refresh';

        } else if (type === ID_COOKIE) {

            // The ID cookie is used by the OAuth Agent to indicate that the user is logged in
            return '/oauth-agent';

        } else {

            // The base path is used for APIs, and requires the access token cookie
            return '/';
        }
    }

    /*
     * Get options when expiring a cookie
     */
    private getExpireCookieOptions(type: string, name: string, value: string): SetCookie {

        const options = this.getCookieOptions(type, name, value);
        options.expires = new Date(0);
        return options;
    }
}