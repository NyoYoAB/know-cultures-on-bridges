import { config } from '../config/config.js';

// All API calls go through apiFetch(). Components listen to the window events below;
// they do not examine status codes themselves.
export const AUTH_STORAGE_KEY = 'kcb-auth';
export const AUTH_EXPIRED_EVENT = 'kcb-auth-expired';
export const SUBSCRIPTION_REQUIRED_EVENT = 'kcb-subscription-required';

// A browser's own text for a failed request ("Failed to fetch") does not say what to do.
export const NETWORK_ERROR_MESSAGE = 'Could not reach the server. Check your connection and try again.';

const getToken = () => {
    try {
        return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY))?.token || null;
    } catch {
        return null;
    }
};

/**
 * fetch with the user's token. The backend reads the user only from this token.
 * On 401 the session ended, so the app goes back to the sign-in screen.
 * On 402 the trial or membership ended, so the app shows the paywall.
 */
export const apiFetch = async (url, options = {}) => {
    const headers = new Headers(options.headers);
    const token = getToken();
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    let response;
    try {
        response = await fetch(url, { ...options, headers });
    } catch (err) {
        if (err.name === 'AbortError') throw err; // a user cancel is not an error
        throw new Error(NETWORK_ERROR_MESSAGE);
    }
    if (response.status === 401) {
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    } else if (response.status === 402) {
        window.dispatchEvent(new Event(SUBSCRIPTION_REQUIRED_EVENT));
    }
    return response;
};

/** The backend's message for a failed response (FastAPI's `detail`), or the fallback. */
export const getErrorMessage = async (response, fallback) => {
    try {
        const data = await response.clone().json();
        return typeof data.detail === 'string' ? data.detail : fallback;
    } catch {
        return fallback;
    }
};

/** Full URL of an API path. */
export const apiUrl = (path) => `${config.api.baseUrl}${path}`;
