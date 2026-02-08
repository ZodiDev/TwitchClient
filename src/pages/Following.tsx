import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { getStreams, getUsers } from '../services/twitch';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

export const Following = () => {
    const { followedChannels, accessToken, clientId, unfollowChannel } = useAuthStore();
    const [liveStreams, setLiveStreams] = useState<any[]>([]);
    const [channelInfos, setChannelInfos] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (followedChannels.length === 0 || !accessToken || !clientId) {
                setLoading(false);
                return;
            }
            try {
                const streams = await getStreams(followedChannels, accessToken, clientId, 'user_login');
                setLiveStreams(streams);

                const users = await getUsers(followedChannels, accessToken, clientId);
                const infoMap: Record<string, any> = {};
                users.forEach((u: any) => {
                    infoMap[u.login.toLowerCase()] = u;
                });
                setChannelInfos(infoMap);
            } catch (error) {
                console.error("Failed to fetch following data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, [followedChannels, accessToken, clientId]);

    const isLive = (channel: string) => liveStreams.find(s => s.user_login.toLowerCase() === channel.toLowerCase());

    if (loading) return <div className="flex-1 flex items-center justify-center text-neutral-500">Loading...</div>;

    const liveChannels = followedChannels.filter(c => isLive(c));
    const offlineChannels = followedChannels.filter(c => !isLive(c));

    return (
        <div className="flex-1 p-8 overflow-y-auto animate-fade-in">
            <h1 className="text-3xl font-bold mb-8">Following</h1>

            {followedChannels.length === 0 ? (
                <div className="text-center text-neutral-500 mt-20">
                    <Heart className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p className="text-xl">You are not following any channels yet.</p>
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Live Channels */}
                    {liveChannels.length > 0 && (
                        <section>
                            <h2 className="text-xl font-semibold mb-4 text-red-500 flex items-center gap-2">
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                Live Now
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {liveChannels.map(channel => {
                                    const stream = isLive(channel);
                                    const user = channelInfos[channel.toLowerCase()];
                                    return (
                                        <Link key={channel} to={`/${channel}`} className="bg-[#18181b] border border-[#2d2d2d] rounded-xl overflow-hidden hover:border-[#9146ff] transition-all group">
                                            <div className="aspect-video bg-[#0e0e10] relative">
                                                <img 
                                                    src={stream?.thumbnail_url.replace('{width}', '440').replace('{height}', '248')} 
                                                    alt={stream?.title} 
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">LIVE</div>
                                                <div className="absolute bottom-2 left-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
                                                    {stream?.viewer_count.toLocaleString()} viewers
                                                </div>
                                            </div>
                                            <div className="p-3 flex gap-3">
                                                <img src={user?.profile_image_url} alt={channel} className="w-10 h-10 rounded-full bg-[#2d2d2d]" />
                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-white truncate group-hover:text-[#9146ff] transition-colors">{user?.display_name || channel}</h3>
                                                    <p className="text-sm text-neutral-400 truncate">{stream?.game_name}</p>
                                                    <p className="text-xs text-neutral-500 truncate mt-1">{stream?.title}</p>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* Offline Channels */}
                    {offlineChannels.length > 0 && (
                        <section>
                             <h2 className="text-xl font-semibold mb-4 text-neutral-400">Offline Channels</h2>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {offlineChannels.map(channel => {
                                    const user = channelInfos[channel.toLowerCase()];
                                    return (
                                        <Link key={channel} to={`/${channel}`} className="bg-[#18181b] border border-[#2d2d2d] rounded-xl p-4 flex items-center gap-4 hover:bg-[#26262c] transition-colors group relative">
                                            <img src={user?.profile_image_url} alt={channel} className="w-12 h-12 rounded-full bg-[#2d2d2d] grayscale group-hover:grayscale-0 transition-all" />
                                            <div>
                                                <h3 className="font-bold text-white group-hover:text-[#9146ff] transition-colors">{user?.display_name || channel}</h3>
                                                <button 
                                                    onClick={(e) => { e.preventDefault(); unfollowChannel(channel); }}
                                                    className="text-xs text-neutral-500 hover:text-red-500 underline mt-1"
                                                >
                                                    Unfollow
                                                </button>
                                            </div>
                                        </Link>
                                    );
                                })}
                             </div>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
};
