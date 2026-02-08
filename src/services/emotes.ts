export interface Emote {
  code: string;
  url: string;
  provider: '7TV' | 'BTTV' | 'FFZ' | 'Twitch';
}

export const fetchSevenTVEmotes = async (channelId: string): Promise<Emote[]> => {
  try {
    const response = await fetch(`https://7tv.io/v3/users/twitch/${channelId}`);
    if (!response.ok) return [];
    
    const data = await response.json();
    if (!data.emote_set?.emotes) return [];
    
    return data.emote_set.emotes.map((emote: any) => ({
      code: emote.name,
      url: `https://cdn.7tv.app/emote/${emote.id}/1x.webp`,
      provider: '7TV'
    }));
  } catch (error) {
    console.error('Failed to fetch 7TV emotes', error);
    return [];
  }
};

export const fetchGlobalSevenTVEmotes = async (): Promise<Emote[]> => {
    try {
        // 7TV Global Emote Set ID (commonly used)
        const response = await fetch('https://7tv.io/v3/emote-sets/global');
        
        if (!response.ok) return [];
        const data = await response.json();
        if (!data.emotes) return [];

         return data.emotes.map((emote: any) => ({
            code: emote.name,
            url: `https://cdn.7tv.app/emote/${emote.id}/1x.webp`,
            provider: '7TV'
        }));
    } catch (e) {
        console.error("Failed to fetch global 7TV emotes", e);
        return [];
    }
}
