import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SpotifyAuthProvider } from "./SpotifyAuth/SpotifyAuthProvider";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SpotifyAuthProvider clientId={import.meta.env.VITE_SPOTIFY_CLIENT_ID}>
      <App />
    </SpotifyAuthProvider>
  </StrictMode>,
);