const clientId = process.env.VITE_SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_API_CLIENT_SECRET;

type TokenResponse = { access_token: string; expires_in: number; error?: string };

export async function getAccessToken() {
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });

  const body: TokenResponse = await response.json();

  if (!response.ok) throw new Error(`Could not get a token: ${body.error}`);
  
  return body.access_token;
}

type Artist = { name: string; external_urls: { spotify: string } };

export async function searchArtists(token: string, query: string) {
  const params = new URLSearchParams({ q: query, type: "artist", market: "US", limit: "5" });
  const response = await fetch(`https://api.spotify.com/v1/search?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) throw new Error(`Could not search (${response.status})`);

  const body: { artists: { items: Artist[] } } = await response.json();
  
  return body.artists.items;
}