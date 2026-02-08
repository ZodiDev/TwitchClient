import { Search, User, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchChannels } from '../../services/twitch';

export const Header = () => {
    const { user, logout, clientId, accessToken } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showResults, setShowResults] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const navigate = useNavigate();

    const searchRef = useRef<HTMLDivElement>(null);




    // Search Logic
    useEffect(() => {
        const delayDebounce = setTimeout(async () => {
             if (searchQuery.trim().length > 2 && clientId && accessToken) {
                 try {
                     const results = await searchChannels(searchQuery, accessToken, clientId);
                     setSearchResults(results);
                     setShowResults(true);
                 } catch (e) {
                     console.error(e);
                 }
             } else {
                 setSearchResults([]);
                 setShowResults(false);
             }
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [searchQuery, clientId, accessToken]);

    // Close search on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowResults(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };



    return (
        <header className="h-14 bg-[#18181b] border-b border-[#000000] flex items-center px-4 shrink-0 justify-between z-50 relative shadow-sm">
            <div className="flex items-center gap-6">
                <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                   <div className="bg-[#9146ff] p-1.5 rounded-lg">
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                       <path d="M2.1499 0L.5359 4.143V19.643H6.4259V24L10.7679 19.643H14.1299L23.4639 10.302V0H2.1499ZM21.3199 9.241L18.0679 12.492H13.6279L10.5939 15.526V12.492H6.4259V2.143H21.3199V9.241Z"/>
                       <path d="M10.8879 5.868H12.4939V9.582H10.8879V5.868ZM16.4879 5.868H18.0939V9.582H16.4879V5.868Z"/>
                     </svg>
                   </div>
                   <span className="font-bold text-lg hidden md:block text-[#efeff1]">TwitchClient</span>
                </Link>

                <nav className="hidden md:flex items-center gap-6 font-semibold text-neutral-200">
                    <Link to="/" className="hover:text-[#bf94ff] transition-colors">Browse</Link>
                    <Link to="/following" className="hover:text-[#bf94ff] transition-colors">Following</Link>
                    <Link to="/ranked" className="hover:text-[#bf94ff] transition-colors">Ranked</Link>
                </nav>
            </div>

            <div className="flex-1 max-w-md mx-4 relative" ref={searchRef}>
                <div className="relative group">
                    <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => { if (searchResults.length > 0) setShowResults(true); }}
                        placeholder="Search"
                        className="w-full bg-[#0e0e10] border border-neutral-700 text-neutral-200 rounded-md py-2 pl-3 pr-10 focus:outline-none focus:border-[#9146ff] focus:ring-2 focus:ring-[#9146ff]/30 transition-all placeholder:text-neutral-500 font-medium"
                    />
                    <div className="absolute right-0 top-0 h-full w-10 flex items-center justify-center bg-[#29292e] rounded-r-md border-l border-neutral-700">
                        <Search className="w-5 h-5 text-neutral-400" />
                    </div>
                </div>

                {showResults && (
                    <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#18181b] border border-[#2d2d2d] rounded-lg shadow-2xl max-h-96 overflow-y-auto z-50">
                        {searchResults.length > 0 ? (
                            searchResults.map(channel => (
                                <Link 
                                    key={channel.id} 
                                    to={`/${channel.display_name}`}
                                    onClick={() => { setShowResults(false); setSearchQuery(''); }}
                                    className="flex items-center gap-3 p-2.5 hover:bg-[#26262c] transition-colors active:bg-[#2d2d33]"
                                >
                                    <img src={channel.thumbnail_url} alt={channel.display_name} className="w-8 h-8 rounded-full bg-neutral-800 object-cover" />
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm text-[#efeff1]">{channel.display_name}</span>
                                        {channel.is_live && <span className="text-[10px] text-red-500 font-semibold uppercase">Live</span>}
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="p-4 text-center text-sm text-neutral-500">No results found</div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3">
                 {/* Save Channel Button (only if on a channel page) */}


                <div className="relative">
                    {/* Notification bell removed by request */}
                </div>
                
                <div className="relative">
                    <button 
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="w-8 h-8 rounded-full bg-[#9146ff] flex items-center justify-center text-white font-bold hover:ring-2 hover:ring-offset-2 hover:ring-offset-[#18181b] hover:ring-[#9146ff] transition-all overflow-hidden"
                    >
                        {user?.profile_image_url ? (
                            <img src={user.profile_image_url} alt={user.login} className="w-full h-full object-cover" />
                        ) : (
                            user?.login ? user.login.charAt(0).toUpperCase() : <User className="w-5 h-5" />
                        )}
                    </button>

                    {showUserMenu && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-[#18181b] border border-[#2d2d2d] rounded-lg shadow-xl py-1 z-50">
                            <div className="px-4 py-3 border-b border-[#2d2d2d]">
                                <p className="text-sm font-bold text-white">{user?.display_name || 'Guest'}</p>
                                <p className="text-xs text-neutral-500 truncate">Logged in as {user?.login}</p>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-[#26262c] flex items-center gap-2 transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                Log Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
