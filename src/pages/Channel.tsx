import { useParams } from 'react-router-dom';
import { TwitchPlayer } from '../components/player/TwitchPlayer';
import { ChatContainer } from '../components/chat/ChatContainer';

export const Channel = () => {
    const { channel } = useParams<{ channel: string }>();

    if (!channel) return <div>Channel not found</div>;

    return (
        <div className="flex h-full w-full overflow-hidden">
            <div className="flex-1 bg-black relative">
                 <TwitchPlayer channel={channel} />
            </div>
            <ChatContainer channel={channel} />
        </div>
    );
};
