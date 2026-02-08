import { useEffect, useState, useRef } from 'react';
import tmi from 'tmi.js';
import { useAuthStore } from '../store/useAuthStore';
import { fetchSevenTVEmotes, fetchGlobalSevenTVEmotes, type Emote } from '../services/emotes';
import { getUserByLogin } from '../services/twitch';
import { getGlobalBadges, getChannelBadges } from '../services/badges';

export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  color: string;
  badges: tmi.Badges;
  emotes: tmi.CommonUserstate['emotes'];
  timestamp: number;
  type: 'message' | 'action';
}

export const useChat = (channel: string) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [customEmotes, setCustomEmotes] = useState<Record<string, Emote>>({});
  const [globalEmotes, setGlobalEmotes] = useState<Record<string, Emote>>({});
  const [allEmotes, setAllEmotes] = useState<string[]>([]);
  const clientRef = useRef<tmi.Client | null>(null);
  const { user, accessToken, clientId } = useAuthStore();
  const [isMod, setIsMod] = useState(false);

  const [badges, setBadges] = useState<Record<string, Record<string, string>>>({}); // set_id -> version -> url

  // Fetch Channel Emotes & Badges
  useEffect(() => {
    const loadEmotesAndBadges = async () => {
      if (!clientId || !accessToken) return;
      
      try {
        // Load Global Badges
        const globalBadges = await getGlobalBadges(accessToken, clientId);
        const badgeMap: Record<string, Record<string, string>> = {};
        
        globalBadges.forEach(set => {
            badgeMap[set.set_id] = {};
            set.versions.forEach(v => {
                badgeMap[set.set_id][v.id] = v.image_url_1x;
            });
        });

        // Load Global Emotes (7TV)
        const global7TV = await fetchGlobalSevenTVEmotes();
        const globalEmoteMap: Record<string, Emote> = {};
        global7TV.forEach(e => {
            globalEmoteMap[e.code] = e;
        });
        setGlobalEmotes(globalEmoteMap);

        // Load Channel Specifics
        let channelEmoteMap: Record<string, Emote> = {};
        if (channel) {
            const channelUser = await getUserByLogin(channel, accessToken, clientId);
            if (channelUser?.id) {
                // Emotes
                const sevenTvEmotes = await fetchSevenTVEmotes(channelUser.id);
                sevenTvEmotes.forEach(e => {
                    channelEmoteMap[e.code] = e;
                });
                
                // Channel Badges
                const channelBadges = await getChannelBadges(channelUser.id, accessToken, clientId);
                channelBadges.forEach(set => {
                    if (!badgeMap[set.set_id]) badgeMap[set.set_id] = {};
                    set.versions.forEach(v => {
                        badgeMap[set.set_id][v.id] = v.image_url_1x;
                    });
                });
            }
        }
        setCustomEmotes(channelEmoteMap);
        setBadges(badgeMap);
        
        // Combine for autocomplete
        // TODO: Add standard Twitch global emotes if possible/desirable
        setAllEmotes([
            ...Object.keys(channelEmoteMap),
            ...Object.keys(globalEmoteMap)
        ]);
      } catch (e) {
        console.error("Failed to load assets", e);
      }
    };

    loadEmotesAndBadges();
  }, [channel, clientId, accessToken]);

  // Connect to Chat
  useEffect(() => {
    if (!channel) return;

    // Only connect if not already connected to the same channel
    if (clientRef.current && clientRef.current.getChannels().includes(`#${channel}`)) {
        return;
    }

    // Disconnect previous client if exists
    if (clientRef.current) {
        clientRef.current.disconnect().catch(console.error);
    }

    const options: tmi.Options = {
        channels: [channel],
        connection: {
            reconnect: true,
            secure: true,
        },
    };

    if (user?.login && accessToken) {
        options.identity = {
            username: user.login,
            password: `oauth:${accessToken}`
        };
    }

    const client = new tmi.Client(options);
    clientRef.current = client;

    client.connect().catch(console.error);

    // Clear messages ONLY when connecting to a new channel
    setMessages([]);

    const processedIds = new Set<string>();
    let isActive = true;

    client.on('message', (_target, tags, msg, _self) => {
        if (!isActive) return;

        const id = tags.id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Prevent duplicates
        if (processedIds.has(id)) return;
        processedIds.add(id);
        
        // Keep set size manageable
        if (processedIds.size > 1000) {
            const iterator = processedIds.values();
            const firstVal = iterator.next().value;
            if (firstVal) processedIds.delete(firstVal);
        }

        const newMessage: ChatMessage = {
            id,
            username: tags['display-name'] || tags.username || 'Anonymous',
            message: msg,
            color: tags.color || '#FFFFFF',
            badges: tags.badges || {},
            emotes: tags.emotes,
            timestamp: parseInt(tags['tmi-sent-ts'] || Date.now().toString()),
            type: tags['message-type'] === 'action' ? 'action' : 'message'
        };
        
        setMessages(prev => {
            const newMessages = [...prev, newMessage];
            if (newMessages.length > 200) {
                return newMessages.slice(-200);
            }
            return newMessages;
        });
    });

    // Determine if I am a mod
    client.on('userstate' as any, (_channel: string, tags: tmi.ChatUserstate) => {
        if (!isActive) return;
        if (tags.mod || tags.badges?.broadcaster) {
            setIsMod(true);
        } else if (user?.login?.toLowerCase() === channel.toLowerCase()) {
             setIsMod(true);
        }
    });

    return () => {
        isActive = false;
        // Don't disconnect on unmount immediately, wait or check context
        // But for generic hook, we should disconnect. 
        // The issue is likely that this hook is re-running due to dependency changes.
        // We will remove user?.login and accessToken from dependency and use refs if needed, 
        // or just accept that changing user reconnects chat.
        if (clientRef.current) {
            clientRef.current.disconnect().catch(console.error);
            clientRef.current = null;
        }
    };
  }, [channel]); // Only re-run if channel changes. User/Token changes will require a full reload or won't happen mid-session often.

  const sendMessage = (msg: string) => {
      if (clientRef.current && channel) {
          clientRef.current.say(channel, msg);
      }
  };

  const deleteMessage = (msgId: string) => {
      if (clientRef.current && channel) {
          clientRef.current.deletemessage(channel, msgId).catch(console.error);
      }
  };

  const timeoutUser = (username: string, duration: number = 600) => {
      if (clientRef.current && channel) {
          clientRef.current.timeout(channel, username, duration).catch(console.error);
      }
  };

  const banUser = (username: string) => {
      if (clientRef.current && channel) {
          clientRef.current.ban(channel, username).catch(console.error);
      }
  };

  return { messages, sendMessage, customEmotes, globalEmotes, allEmotes, badges, deleteMessage, timeoutUser, banUser, isMod };
};
