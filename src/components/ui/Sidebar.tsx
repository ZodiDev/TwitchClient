import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { getStreams, getUsers } from '../../services/twitch';

export const Sidebar = () => {
    const { followedChannels, accessToken, clientId } = useAuthStore();
    const [liveStreams, setLiveStreams] = useState<any[]>([]);
    const [channelInfos, setChannelInfos] = useState<Record<string, { profile_image_url: string, display_name: string }>>({}); // Map login -> info
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
             if (followedChannels.length === 0 || !accessToken || !clientId) {
                setLiveStreams([]);
                setChannelInfos({});
                return;
            }
            try {
                // Fetch Live Status
                const streams = await getStreams(followedChannels, accessToken, clientId, 'user_login');
                setLiveStreams(streams);

                // Fetch User Info (Icons & Display Name)
                const users = await getUsers(followedChannels, accessToken, clientId);
                const infoMap: Record<string, { profile_image_url: string, display_name: string }> = {};
                users.forEach((u: any) => {
                    infoMap[u.login.toLowerCase()] = {
                        profile_image_url: u.profile_image_url,
                        display_name: u.display_name
                    };
                });
                setChannelInfos(infoMap);

            } catch (error) {
                console.error("Failed to fetch sidebar data", error);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 60000); // Update every minute
        return () => clearInterval(interval);
    }, [followedChannels, accessToken, clientId]);

    const isLive = (channel: string) => liveStreams.some(s => s.user_login.toLowerCase() === channel.toLowerCase());
    const getViewerCount = (channel: string) => {
        const stream = liveStreams.find(s => s.user_login.toLowerCase() === channel.toLowerCase());
        return stream ? formatViewers(stream.viewer_count) : '';
    };

    const formatViewers = (count: number) => {
        if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
        return count.toString();
    };

    // Sort channels: Live first, then alphabetical
    const sortedChannels = [...followedChannels].sort((a, b) => {
        const aLive = isLive(a);
        const bLive = isLive(b);

        if (aLive && !bLive) return -1;
        if (!aLive && bLive) return 1;
        
        // Secondary sort by name generally good UX.
        // Use display name if available, otherwise login.
        const aName = channelInfos[a.toLowerCase()]?.display_name || a;
        const bName = channelInfos[b.toLowerCase()]?.display_name || b;
        return aName.localeCompare(bName);
    });

    return (
        <aside className={`${isCollapsed ? 'w-16' : 'w-60'} bg-[#1f1f23] flex-shrink-0 flex flex-col transition-all duration-300 border-r border-[#000000] h-full`}>
            <div className="p-3 items-center justify-between hidden md:flex">
                {!isCollapsed && <span className="font-semibold text-xs uppercase tracking-wider text-neutral-200">Following</span>}
                <button 
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="p-1 hover:bg-[#35353b] rounded text-neutral-200"
                    title={isCollapsed ? "Expand" : "Collapse"}
                >
                    {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2 scrollbar-thin scrollbar-thumb-[#2d2d2d] hover:scrollbar-thumb-[#404040]">
                {sortedChannels.length === 0 ? (
                    null
                ) : (
                    sortedChannels.map(channel => {
                        const live = isLive(channel);
                        const info = channelInfos[channel.toLowerCase()];
                        
                        return (
                            <NavLink
                                key={channel}
                                to={`/${channel}`}
                                className={({ isActive }) => 
                                    `flex items-center gap-3 px-3 py-2 hover:bg-[#26262c] transition-colors ${isActive ? 'bg-[#26262c]' : ''} ${isCollapsed ? 'justify-center' : ''}`
                                }
                            >
                                <div className="relative shrink-0">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold uppercase text-sm overflow-hidden ${live ? 'bg-[#9146ff]' : 'bg-[#2d2d31] grayscale opacity-70'}`}>
                                        {info?.profile_image_url ? (
                                            <img 
                                                src={info.profile_image_url} 
                                                alt={channel} 
                                                className="w-full h-full object-cover" 
                                            />
                                        ) : (
                                            (info?.display_name || channel).charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    {live && (
                                        <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-[#1f1f23] rounded-full"></span>
                                    )}
                                </div>
                                
                                {!isCollapsed && (
                                    <div className="flex-1 min-w-0 flex justify-between items-center">
                                        <div>
                                            <p className="font-medium text-sm text-[rgb(239,239,241)] truncate leading-tight">{info?.display_name || channel}</p>
                                            <p className="text-xs text-[#adadb8] truncate">
                                                {live 
                                                    ? (liveStreams.find(s => s.user_login.toLowerCase() === channel.toLowerCase())?.game_name || 'Live') 
                                                    : 'Offline'
                                                }
                                            </p> 
                                        </div>
                                        {live && (
                                            <div className="flex items-center gap-1">
                                               <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                               <span className="text-xs text-neutral-200 tabular-nums">{getViewerCount(channel)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </NavLink>
                        );
                    })
                )}
            </div>
            
            {/* Help text removed by request */}
        </aside>
    );
};
