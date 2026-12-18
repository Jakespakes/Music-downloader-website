import "./SearchForm.css"
import { useState, type SubmitEvent } from "react"

interface searchFormProps {
    searchQuery: string;
    setSearchQuery: (searchQuery: string) => void;
}

export default function SearchForm({ setSearchQuery }: searchFormProps) {
    const [query, setQuery] = useState<string>("");

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setSearchQuery(query);
    }

    function handleReset() {
        setQuery("");
    }

    return (
        <form
            className="nav-form"
            onSubmit={handleSubmit}
            onReset={handleReset}
        >
            <button type="submit">
                <svg width="16" height="16" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="search">
                    <path d="M7.667 12.667A5.333 5.333 0 107.667 2a5.333 5.333 0 000 10.667zM14.334 14l-2.9-2.9" stroke="currentColor" strokeWidth="1.333" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            <input
                className="nav-form-input"
                placeholder="Search for anything"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search for anything"
            />
            <button className="nav-form-reset" type="reset">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </form>
    );
}