import { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { Twitch, Search } from 'lucide-react';

export const Home = () => {
    const { user } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9146ff]/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#bf94ff]/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="bg-[#18181b] p-8 rounded-2xl shadow-2xl border border-[#2d2d2d] max-w-2xl w-full relative z-10 backdrop-blur-sm bg-opacity-90">
                <div className="mb-6 inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#9146ff]/20 text-[#bf94ff] shadow-[0_0_15px_rgba(145,70,255,0.3)] overflow-hidden border-4 border-[#18181b]">
                    {user?.profile_image_url ? (
                        <img src={user.profile_image_url} alt={user.display_name} className="w-full h-full object-cover" />
                    ) : (
                        <Twitch className="w-10 h-10" />
                    )}
                </div>
                
                <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                    Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9146ff] to-[#bf94ff]">{user?.display_name || 'Guest'}</span>
                </h1>
                <p className="text-neutral-400 mb-8 text-lg">
                    {user ? 'Ready to watch your favorite interactions?' : 'Connect to chat and moderate streams.'}
                </p>

                <form onSubmit={handleSearch} className="relative max-w-md mx-auto">
                    <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search for a channel..." 
                        className="w-full bg-[#0e0e10] border border-[#2d2d2d] rounded-lg py-3 pl-4 pr-12 text-white placeholder-neutral-500 focus:outline-none focus:border-[#9146ff] focus:ring-1 focus:ring-[#9146ff] transition-all"
                    />
                    <button 
                        type="submit" 
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-neutral-400 hover:text-[#9146ff] transition-colors"
                    >
                        <Search className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};
