import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import { parseHash, validateToken, fetchUser } from './services/twitch';
import { Login } from './components/auth/Login';
import { Layout } from './components/ui/Layout';
import { Home } from './pages/Home';
import { Following } from './pages/Following';
import { Channel } from './pages/Channel';
import { SearchResults } from './pages/SearchResults';
import { Ranked } from './pages/Ranked';

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { accessToken, setAccessToken, setUser, user, clientId } = useAuthStore();
  const location = useLocation();

  // Handle initial auth (hash parsing)
  useEffect(() => {
    const handleAuth = async () => {
      const token = parseHash();
      if (token && clientId) {
        try {
          await validateToken(token);
          setAccessToken(token);
          const userData = await fetchUser(token, clientId);
          setUser(userData);
          window.location.hash = ''; 
        } catch (error) {
          console.error("Auth failed", error);
        }
      }
    };

    handleAuth();
  }, [setAccessToken, setUser, clientId]);

  // Fetch Follows on load or when user changes
  useEffect(() => {
      const loadFollows = async () => {
          if (accessToken && user && clientId) {
             try {
                const { getUserFollows } = await import('./services/twitch');
                const follows = await getUserFollows(user.id, accessToken, clientId);
                const followLogins = follows.map((f: any) => f.broadcaster_login);
                
                // Only update if different to avoid loops? 
                // Actually setFollowedChannels just sets state.
                useAuthStore.getState().setFollowedChannels(followLogins); 
             } catch (e) {
                 console.error("Failed to fetch follows", e);
             }
          }
      };
      loadFollows();
  }, [accessToken, user, clientId]);

  if (!accessToken) {
      if (location.hash.includes('access_token')) {
          return <div className="flex h-screen items-center justify-center text-white bg-neutral-900 font-bold text-xl animate-pulse">Verifying Access...</div>;
      }
      return (
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-900 to-black">
            <Login />
        </div>
      );
  }
  
  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0e0e10] text-neutral-100 font-sans selection:bg-purple-500/30">
        <AuthWrapper>
            <Layout>
                <Routes>
                    <Route path="/ranked" element={<Ranked />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/following" element={<Following />} />
                    <Route path="/search" element={<SearchResults />} />
                    <Route path="/:channel" element={<Channel />} />
                </Routes>
            </Layout>
        </AuthWrapper>
      </div>
    </BrowserRouter>
  );
}

export default App;
