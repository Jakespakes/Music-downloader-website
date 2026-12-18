import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  ClientConfigError,
  authorize,
  clearSignIn,
  exchangeCode,
  getAccessToken,
  refreshAccessToken,
  signOut,
} from "./SpotifyAuth.ts";

export type Profile = {
  display_name: string | null;
};

type Status = "loading" | "signed-out" | "signed-in" | "error";

type SpotifyAuth = {
  status: Status;
  profile: Profile | null;
  error: string | null;
  signIn: () => void;
  signOut: () => void;
  getAccessToken: () => Promise<string | null>;
  refreshAccessToken: () => Promise<string | null>;
};

const SpotifyAuthContext = createContext<SpotifyAuth | null>(null);
const redirectUri = window.location.origin;

let startup: Promise<Profile | null> | undefined;

async function loadProfile(clientId: string): Promise<Profile | null> {
  const token = await getAccessToken(clientId);
  if (!token) return null;

  const response = await fetch("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`Profile request failed (${response.status})`);
  return response.json();
}

async function start(clientId: string) {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  const state = params.get("state");
  const error = params.get("error");
  if (code || error) window.history.replaceState({}, "", "/");

  if (error) {
    clearSignIn();
    throw new Error(`Authorization failed: ${error}`);
  }
  if (code) await exchangeCode(clientId, code, state, redirectUri);
  return loadProfile(clientId);
}

export function SpotifyAuthProvider({
  clientId,
  children,
}: {
  clientId: string;
  children: ReactNode;
}) {
  const [status, setStatus] = useState<Status>("loading");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId) {
      setError("Set VITE_SPOTIFY_CLIENT_ID in .env");
      setStatus("error");
      return;
    }

    startup ??= start(clientId);
    startup
      .then((result) => {
        setProfile(result);
        setStatus(result ? "signed-in" : "signed-out");
      })
      .catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Authorization failed");
        setStatus("error");
      });
  }, [clientId]);

  function handleSignIn() {
    void authorize(clientId, redirectUri);
  }

  function markSignedOut() {
    setProfile(null);
    setStatus("signed-out");
  }

  function handleSignOut() {
    signOut();
    setError(null);
    markSignedOut();
  }

  async function withSession(renew: () => Promise<string | null>) {
    try {
      const token = await renew();
      if (token) setError(null);
      else markSignedOut();
      return token;
    } catch (cause) {
      setError(
        cause instanceof ClientConfigError ? cause.message : "Could not reach Spotify. Try again.",
      );
      throw cause;
    }
  }

  const auth: SpotifyAuth = {
    status,
    profile,
    error,
    signIn: handleSignIn,
    signOut: handleSignOut,
    getAccessToken: () => withSession(() => getAccessToken(clientId)),
    refreshAccessToken: () => withSession(() => refreshAccessToken(clientId)),
  };

  return <SpotifyAuthContext.Provider value={auth}>{children}</SpotifyAuthContext.Provider>;
}

export function useSpotifyAuth() {
  const auth = useContext(SpotifyAuthContext);
  if (!auth) throw new Error("useSpotifyAuth must be used inside SpotifyAuthProvider");
  return auth;
}