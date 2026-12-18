import "./Navbar.css"
import SearchForm from './SearchForm'

type NavbarProps = {
    profile: { display_name: string };
    signIn: () => void;
    signOut: () => void;
    handleRefresh: () => void;
    searchQuery: string;
    setSearchQuery: (searchQuery: string) => void;
};

export default function Navbar({
    profile,
    signIn,
    signOut,
    handleRefresh,
    searchQuery,
    setSearchQuery,
}: NavbarProps) {
    return (
        <nav className="nav-bar">
            <div className="nav-left">
                <a className="nav-logo">
                    Logo
                </a>
            </div>
            <div className="nav-center">
                <SearchForm
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                />
            </div>
            <div className="nav-right">
                <p>Welcome, {profile.display_name}</p>
                <div
                    className="clickable-button"
                    onClick={() => void handleRefresh()}
                >
                    Refresh access token
                </div>
                {!profile ? (
                    <div
                        className="clickable-button"
                        onClick={signIn}
                    >
                        Login
                    </div>
                ) : (
                    <div
                        className="clickable-button"
                        onClick={signOut}
                    >
                        Sign out
                    </div>
                )}

            </div>
        </nav>
    )
}