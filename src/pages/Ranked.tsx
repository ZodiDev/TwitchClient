import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { getRankedLeaderboard, getPlayerDetails, getLiveMatches } from '../services/ranked';
import { getStreams, getUsersById, getUsers } from '../services/twitch';
import { Link } from 'react-router-dom';
import { Trophy, Swords } from 'lucide-react';

export const Ranked = () => {
    const { accessToken, clientId } = useAuthStore();
    const [players, setPlayers] = useState<any[]>([]); 
    const [liveStreams, setLiveStreams] = useState<any[]>([]);
    const [inProgressMatches, setInProgressMatches] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
             // Only show full loading state if we have no data
            if (players.length === 0) setLoading(true);

            try {
                // 1. Fetch Top 50 Ranked Players
                const allRankedData = await getRankedLeaderboard(50);
                // API might return more than requested, so force slice to 50
                const rankedData = allRankedData.slice(0, 50);
                
                if (rankedData.length === 0) {
                    setLoading(false);
                    return;
                }

                // 2. Fetch Details (Throttled/Batched)
                const chunkSize = 5;
                const enrichedData: any[] = [];
                
                // Helper to process a chunk
                const processChunk = async (chunk: typeof rankedData) => {
                    const promises = chunk.map(p => getPlayerDetails(p.nickname));
                    return Promise.all(promises);
                };

                for (let i = 0; i < rankedData.length; i += chunkSize) {
                    const chunk = rankedData.slice(i, i + chunkSize);
                    const details = await processChunk(chunk);
                    
                    details.forEach((d, idx) => {
                        const originalIndex = i + idx;
                        enrichedData[originalIndex] = {
                            ...rankedData[originalIndex],
                            // Store the Twitch ID if available
                            twitchId: d?.connections?.twitch?.id || null, 
                            // Store name for fallback, will be updated by authoritative fetch if possible
                            twitchLogin: d?.connections?.twitch?.name || null,
                            uuid: rankedData[originalIndex].uuid
                        };
                    });
                }
                
                // 3. Check Live Status on Twitch
                // The MCSR API sometimes returns a username instead of a numeric ID in connections.twitch.id
                // We need to separate them.
                const validTwitchItems = enrichedData.filter(p => !!p.twitchId);
                
                const twitchIds: string[] = [];
                const twitchLogins: string[] = [];

                validTwitchItems.forEach(p => {
                    // Check if it's numeric (standard Twitch ID)
                    if (/^\d+$/.test(p.twitchId)) {
                        twitchIds.push(p.twitchId);
                    } else {
                        // It's likely a login name
                        twitchLogins.push(p.twitchId);
                    }
                });

                let streams: any[] = [];

                // Fetch by ID
                if (twitchIds.length > 0 && clientId && accessToken) {
                     const streamsById = await getStreams(twitchIds, accessToken, clientId); // This uses user_id
                     streams = [...streams, ...streamsById];
                     
                     // Also fetch users by ID to get their login names for links
                     const usersById = await getUsersById(twitchIds, accessToken, clientId);
                     const idToLoginMap: Record<string, string> = {};
                     usersById.forEach((u: any) => idToLoginMap[u.id] = u.login);
                     
                     enrichedData.forEach(p => {
                         if (p.twitchId && idToLoginMap[p.twitchId]) {
                             p.twitchLogin = idToLoginMap[p.twitchId];
                         }
                     });
                }

                // Fetch by Login (for those with non-numeric 'id')
                if (twitchLogins.length > 0 && clientId && accessToken) {
                     const usersByLogin = await getUsers(twitchLogins, accessToken, clientId);
                     
                     const resolvedIds = usersByLogin.map((u: any) => u.id);
                     if (resolvedIds.length > 0) {
                         const streamsByResolvedId = await getStreams(resolvedIds, accessToken, clientId);
                         streams = [...streams, ...streamsByResolvedId];
                     }

                     // Update enrichedData with correct login/id from the resolution
                     const loginToIdMap: Record<string, string> = {};
                     usersByLogin.forEach((u: any) => loginToIdMap[u.login.toLowerCase()] = u.id);

                     enrichedData.forEach(p => {
                        // If we treated it as login, update its ID if found
                        if (p.twitchId && !/^\d+$/.test(p.twitchId)) {
                            // p.twitchId is a string here because of the check
                            const resolvedId = loginToIdMap[p.twitchId.toLowerCase()];
                            if (resolvedId) {
                                // The current p.twitchId is actually the login name
                                p.twitchLogin = p.twitchId; 
                                p.twitchId = resolvedId; // Now it's a real ID
                            }
                        }
                     });
                }
                
                setPlayers(enrichedData); // Restore missing state update
                setLiveStreams(streams);

                // 4. Fetch Active Matches for "In Match" indicator
                // We do this non-blocking or allow it to update state separately?
                // For simplicity, let's fetch it here and update a separate state or re-update players?
                // Separate state is better to avoid complex re-merging.
                const liveMatchUUIDs = await getLiveMatches();
                setInProgressMatches(new Set(liveMatchUUIDs));

            } catch (error) {
                console.error("Failed to fetch ranked data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 60000); 
        return () => clearInterval(interval);
    }, [accessToken, clientId]);

    const isLive = (twitchId: string | null) => {
        if (!twitchId) return undefined;
        // liveStreams are fetched by ID, so they have user_id. 
        // We updated p.twitchId to be real ID in the logic above.
        return liveStreams.find(s => s.user_id === twitchId);
    };

    const isInMatch = (uuid: string) => {
        // Normalize uuid just in case
        const cleanUuid = uuid.replace(/-/g, '');
        return inProgressMatches.has(cleanUuid);
    };

    const livePlayers = players.filter(p => !!isLive(p.twitchId)); // Filter by LIVE status
    const offlinePlayers = players.filter(p => !isLive(p.twitchId));

    if (loading && players.length === 0) return <div className="flex-1 flex items-center justify-center text-neutral-500">Loading Ranked Data...</div>;

    return (
        <div className="flex-1 p-8 overflow-y-auto animate-fade-in">
            <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
                <Trophy className="text-yellow-500" />
                MCSR Ranked Top 50
            </h1>

            <div className="space-y-12">
                {/* Live Players Section - Full Cards */}
                {livePlayers.length > 0 && (
                    <section>
                        <h2 className="text-xl font-semibold mb-4 text-red-500 flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                            Live Now
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {livePlayers.map(player => {
                                const stream = isLive(player.twitchId);
                                const avatarUrl = `https://minotar.net/helm/${player.uuid}/64.png`;
                                
                                return (
                                    <div key={player.uuid} className="bg-[#18181b] border border-red-500/50 rounded-xl overflow-hidden hover:border-[#9146ff] transition-all group flex flex-col">
                                        <div className="relative aspect-video bg-[#0e0e10]">
                                             <Link to={player.twitchLogin ? `/${player.twitchLogin}` : '#'} className="block w-full h-full"> 
                                                <img 
                                                    src={stream.thumbnail_url.replace('{width}', '440').replace('{height}', '248')} 
                                                    alt={stream.title} 
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute top-2 left-2 flex gap-1">
                                                    <div className="bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">LIVE</div>
                                                    {isInMatch(player.uuid) && (
                                                        <div className="bg-blue-600 text-white text-xs font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                                                            <Swords className="w-3 h-3" />
                                                            <span>IN MATCH</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="absolute bottom-2 left-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
                                                    {stream.viewer_count.toLocaleString()} viewers
                                                </div>
                                            </Link>
                                        </div>

                                        <div className="p-3 flex items-center gap-3 bg-[#18181b]">
                                            <div className="shrink-0 relative">
                                                <div className="w-10 h-10 rounded bg-[#2d2d2d] overflow-hidden">
                                                    <img src={avatarUrl} alt={player.nickname} className="w-full h-full object-contain" />
                                                </div>
                                            </div>
                                            
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between">
                                                    <Link to={player.twitchLogin ? `/${player.twitchLogin}` : '#'} className={`font-bold truncate text-sm text-white group-hover:text-[#9146ff] transition-colors ${!player.twitchLogin ? 'pointer-events-none' : ''}`}>
                                                        {player.nickname}
                                                    </Link>
                                                    <span className="text-xs font-mono text-yellow-500">#{player.eloRank}</span>
                                                </div>
                                                <p className="text-xs text-neutral-400 truncate">{stream.game_name}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Offline Players Section - Compact Cards */}
                <section>
                    <h2 className="text-xl font-semibold mb-4 text-neutral-400">Leaderboard</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                        {offlinePlayers.map((player) => {
                             const avatarUrl = `https://minotar.net/helm/${player.uuid}/64.png`;
                             
                             return (
                                <Link 
                                    key={player.uuid} 
                                    to={player.twitchLogin ? `/${player.twitchLogin}` : '#'}
                                    className={`bg-[#18181b] border border-[#2d2d2d] rounded-lg p-3 flex items-center gap-3 hover:bg-[#26262c] transition-all group ${!player.twitchLogin ? 'opacity-70 cursor-default pointer-events-none' : 'hover:border-[#9146ff]'}`}
                                >
                                    <div className="w-10 h-10 rounded bg-[#2d2d2d] overflow-hidden shrink-0 relative">
                                        <img 
                                            src={avatarUrl} 
                                            alt={player.nickname} 
                                            className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all"
                                            onError={(e) => {
                                                // Fallback to text if image fails
                                                e.currentTarget.style.display = 'none';
                                                e.currentTarget.parentElement?.classList.add('flex', 'items-center', 'justify-center');
                                                e.currentTarget.parentElement!.innerHTML = `<span class="text-xs font-bold text-neutral-500">${player.nickname.charAt(0)}</span>`;
                                            }}
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between">
                                             <span className="font-bold text-sm text-neutral-200 truncate group-hover:text-[#9146ff] transition-colors">{player.nickname}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                                            <span className="text-yellow-500/80 font-mono">#{player.eloRank}</span>
                                            <span>•</span>
                                            <span>{player.eloRate} Elo</span>
                                            {isInMatch(player.uuid) && (
                                                <>
                                                    <span>•</span>
                                                    <span className="text-blue-400 flex items-center gap-1 font-bold">
                                                        <Swords className="w-3 h-3" />
                                                        IN MATCH
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                             );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
};
