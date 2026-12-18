const AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const SCOPES = "";
const VERIFIER_KEY = "spotify_pkce_verifier";
const STATE_KEY = "spotify_auth_state";
const TOKENS_KEY = "spotify_tokens";
const EXPIRY_MARGIN_MS = 60_000;

type Tokens = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  sessionId: string;
};

type TokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
};

export async function authorize(clientId: string, redirectUri: string) {
  const verifier = randomString(64);
  const state = randomString(16);
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    state,
    code_challenge_method: "S256",
    code_challenge: await sha256Base64Url(verifier),
  });
  if (SCOPES) params.set("scope", SCOPES);

  window.location.assign(`${AUTHORIZE_URL}?${params}`);
}

function randomString(length: number) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => chars[byte % chars.length]).join("");
}

async function sha256Base64Url(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function exchangeCode(
  clientId: string,
  code: string,
  state: string | null,
  redirectUri: string,
) {
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  const expectedState = sessionStorage.getItem(STATE_KEY);
  clearSignIn();
  if (!verifier || !expectedState || state !== expectedState) {
    throw new Error("Sign-in could not be verified. Sign in again from this tab.");
  }

  const response = await postToken({
    client_id: clientId,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: verifier,
  });
  if (!response.ok) throw new Error("Could not exchange the authorization code");

  const json: Required<TokenResponse> = await response.json();
  saveTokens(json, json.refresh_token, randomString(16));
}

export function clearSignIn() {
  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
}

function saveTokens(response: TokenResponse, refreshToken: string, sessionId: string) {
  const tokens: Tokens = {
    accessToken: response.access_token,
    refreshToken,
    expiresAt: Date.now() + response.expires_in * 1000,
    sessionId,
  };
  localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  return tokens;
}

function postToken(body: Record<string, string>) {
  return fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
}

export async function getAccessToken(clientId: string) {
  const tokens = readTokens();
  if (!tokens) return null;
  if (Date.now() < tokens.expiresAt - EXPIRY_MARGIN_MS) return tokens.accessToken;
  return refreshAccessToken(clientId);
}

function readTokens(): Tokens | null {
  const stored = localStorage.getItem(TOKENS_KEY);
  return stored ? JSON.parse(stored) : null;
}

export class ClientConfigError extends Error {
  constructor() {
    super("Spotify rejected the app's Client ID. Check VITE_SPOTIFY_CLIENT_ID in .env.");
  }
}

export async function refreshAccessToken(clientId: string) {
  const before = readTokens();

  // One refresh at a time, across every tab of this app.
  return navigator.locks.request("spotify-token-refresh", async () => {
    const tokens = readTokens();
    if (!tokens) return null;
    // Another call refreshed while this one waited. Use its token.
    if (tokens.accessToken !== before?.accessToken) return tokens.accessToken;

    const response = await postToken({
      client_id: clientId,
      grant_type: "refresh_token",
      refresh_token: tokens.refreshToken,
    });

    // A sign-out or a new sign-in while this request was pending wins.
    const current = readTokens();
    if (current?.sessionId !== tokens.sessionId) return current?.accessToken ?? null;

    if (!response.ok) {
      const body: { error?: string } = await response.json().catch(() => ({}));
      if (body.error === "invalid_grant") {
        // The refresh token is expired or revoked. Only a new sign-in helps.
        signOut();
        return null;
      }
      if (body.error === "invalid_client") {
        // The app's credentials are wrong. Signing in again or retrying won't help.
        throw new ClientConfigError();
      }
      // 429, 5xx and other errors are temporary. Keep the tokens for the next try.
      throw new Error(`Could not refresh the access token (${response.status})`);
    }

    const json: TokenResponse = await response.json();
    return saveTokens(json, json.refresh_token ?? tokens.refreshToken, tokens.sessionId).accessToken;
  });
}

export function signOut() {
  localStorage.removeItem(TOKENS_KEY);
}