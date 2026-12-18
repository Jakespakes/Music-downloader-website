import "./Home.css"
import axios from "axios"
import { useState, useEffect } from "react"

interface Song {
    name: string;
    length: number;
    image: string;
    artist: string;
}

interface Artist {
    name: string;
    image: string;
}

interface HomeProps {
    searchQuery: string;
}

export default function Home({ searchQuery }: HomeProps) {
    const [songs, setSongs] = useState<Song>();
    const [artists, setArtists] = useState<Artist[]>([]);
    const [error, setError] = useState<string>("");

    const fetchSongs = async (searchQuery: string) => {
        try {
            const result = await axios.get<Artist[]>(
                `/api/spot/search/artists?q=${searchQuery}`
            );

            setArtists(result.data);
        } catch(err) {
            setError(err instanceof Error ? err.message : String(err));
        }
    }

    useEffect(() => {
        if (searchQuery === "") {
            setArtists([]);
            return;
        }

        fetchSongs(searchQuery);
    }, [searchQuery]);

    return (
        <div className="main-body">
            <h3 className="main-body-header">
                First list
            </h3>
            <div className="main-body-listing">
                {artists.map((artist: any) => (
                    <div key={artist.id} className="listing-object">
                        {artist.images?.[0]?.url ? (<img
                            src={artist.images?.[2]?.url ?? artist.images?.[0]?.url} 
                            alt={artist.name}
                        />
                    ) : (
                        <div className="listing-picture">
                            No photo availible
                        </div>
                        )}
                        <h4>{artist.name}</h4>
                        <p>{artist.type.charAt(0).toUpperCase() + artist.type.slice(1)}</p>
                    </div>
                ))}
            </div>
            <h3 className="main-body-header">
                Second list
            </h3>
            <div className="main-body-listing">
                <div className="listing-object">
                    <div className="listing-picture">
                        Kuva tähän
                    </div>
                    <p>Tässä ois</p>
                </div>
                <div className="listing-object">
                    <div className="listing-picture">
                        Kuva tähän
                    </div>
                    <p>Tässä ois</p>
                </div>
            </div>
            <h3 className="main-body-header">
                Third list
            </h3>
            <div className="main-body-listing">
                <div className="listing-object">
                    <div className="listing-picture">
                        Kuva tähän
                    </div>
                    <p>Tässä ois</p>
                </div>
                <div className="listing-object">
                    <div className="listing-picture">
                        Kuva tähän
                    </div>
                    <p>Tässä ois</p>
                </div>
            </div>
        </div>
    );
}