import { useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useSettingsStore } from '../../store/useSettingsStore';

interface TwitchPlayerProps {
    channel: string;
}

export const TwitchPlayer = ({ channel }: TwitchPlayerProps) => {
    const playerRef = useRef<any>(null);
    const embedRef = useRef<HTMLDivElement>(null);
    const { user } = useAuthStore();
    const settings = useSettingsStore(state => state.getSettings(user?.id || 'default'));

    useEffect(() => {
        if (!embedRef.current) return;

        // Load Twitch script if not loaded
        if (!(window as any).Twitch) {
            const script = document.createElement('script');
            script.src = 'https://player.twitch.tv/js/embed/v1.js';
            script.async = true;
            document.body.appendChild(script);
            script.onload = initPlayer;
        } else {
            initPlayer();
        }

        function initPlayer() {
            if (playerRef.current) return; // Already initialized
            
            const options = {
                width: '100%',
                height: '100%',
                channel: channel,
                parent: [window.location.hostname, '127.0.0.1'], // Adjust for production
                autoplay: true,
                muted: false,
            };

            const player = new (window as any).Twitch.Player(embedRef.current, options);
            playerRef.current = player;
            
            // Apply quality setting when ready
            player.addEventListener((window as any).Twitch.Player.READY, () => {
                if (settings.forceHighestQuality) {
                   player.setQuality('chunked'); // 'chunked' is usually Source
                }
            });
        }
        
        return () => {
             // Cleanup handled by React unmount mostly, but if we wanted to be strict:
             // if (playerRef.current) playerRef.current.pause(); 
        };

    }, []);

    // Handle Channel Switch
    useEffect(() => {
        if (playerRef.current) {
            playerRef.current.setChannel(channel);
             if (settings.forceHighestQuality) {
                 // Slight delay or wait for play? 'chunked' is standard for source
                 setTimeout(() => playerRef.current.setQuality('chunked'), 1000);
            }
        }
    }, [channel, settings.forceHighestQuality]);

    return (
        <div className="w-full h-full bg-black relative group">
            <div ref={embedRef} className="w-full h-full" id={`twitch-embed-${channel}`} />
            <div className="absolute top-0 left-0 w-full h-16 bg-gradient-to-b from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        </div>
    );
};
