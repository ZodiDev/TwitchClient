import { useAuthStore } from '../../store/useAuthStore';
import { getAuthUrl } from '../../services/twitch';
import { Twitch } from 'lucide-react';

export const Login = () => {
    const { clientId } = useAuthStore();

    const handleLogin = () => {
        if (clientId) {
            window.location.href = getAuthUrl(clientId);
        } else {
            alert('Client ID is missing. Please set VITE_TWITCH_CLIENT_ID in your .env file or build configuration.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0e0e10] p-4">
            <div className="bg-[#18181b] p-8 rounded-lg shadow-xl w-full max-w-md border border-[#2d2d2d] text-center">
                <div className="flex justify-center mb-6">
                    <Twitch className="w-16 h-16 text-[#bf94ff]" />
                </div>
                
                <h1 className="text-2xl font-bold text-white mb-2">Welcome to Twitch Client</h1>
                <p className="text-neutral-400 mb-8">Login with your Twitch account to access chat and features.</p>
                
                <button
                    onClick={handleLogin}
                    className="w-full bg-[#9146ff] hover:bg-[#772ce8] text-white font-semibold py-3 px-4 rounded transition-colors flex items-center justify-center gap-2"
                >
                    <Twitch className="w-5 h-5" />
                    Log in with Twitch
                </button>
                
                {!clientId && (
                     <p className="text-red-400 text-xs mt-4">
                        Configuration Error: Client ID not found. Ensure VITE_TWITCH_CLIENT_ID is set.
                     </p>
                )}
            </div>
        </div>
    );
};

