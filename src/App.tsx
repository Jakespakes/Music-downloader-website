import './App.css'

import Home from './pages/Home'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import { useState } from 'react'
import { useSpotifyAuth } from './SpotifyAuth/SpotifyAuthProvider'

function App() {
  const { status, profile, error, signIn, signOut, refreshAccessToken } = useSpotifyAuth();
  const [message, setMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  async function handleRefresh() {
    setMessage(null);
    try {
      const token = await refreshAccessToken();
      if (token) setMessage(`Access token refreshed at ${new Date().toLocaleTimeString()}`);
    } catch {
      // The provider keeps the session and sets `error`, which is shown below.
    }
  }

  if (status === "loading") return <p>Loading…</p>;

  if (status === "error") {
    return (
      <div>
        <p>{error}</p>
        <button onClick={() => window.location.assign("/")}>Try again</button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ position: "fixed", inset: 0, overflowY: "auto", display: "grid", placeItems: "start center", paddingTop: 80, textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
        <h1>Welcome</h1>
        <button
          className="clickable-button"
          onClick={signIn}
        >
          Sign in with Spotify
        </button>
      </div>
    );
  }

  return (
    <>
      <Navbar
        profile={{ display_name: profile.display_name ?? "Spotify user" }}
        signIn={signIn}
        signOut={signOut}
        handleRefresh={handleRefresh}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <main>
        {message ? <p style={{ marginTop: 90 }}>{message}</p> : null}
        {error ? <p>{error}</p> : null}
        <div>

        </div>
        <Home 
          searchQuery={searchQuery}
        />
      </main>

      <Footer />
    </>
  );
}

export default App;