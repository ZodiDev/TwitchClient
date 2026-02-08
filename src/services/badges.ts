const BASE_URL = 'https://api.twitch.tv/helix';

export interface BadgeSet {
    set_id: string;
    versions: {
        id: string;
        image_url_1x: string;
        image_url_2x: string;
        image_url_4x: string;
        title: string;
        description: string;
        click_action: string;
        click_url: string;
    }[];
}

export const getGlobalBadges = async (accessToken: string, clientId: string) => {
    const response = await fetch(`${BASE_URL}/chat/badges/global`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Client-Id': clientId
        }
    });

    if (!response.ok) return [];
    const data = await response.json();
    return data.data as BadgeSet[];
};

export const getChannelBadges = async (broadcasterId: string, accessToken: string, clientId: string) => {
    const response = await fetch(`${BASE_URL}/chat/badges?broadcaster_id=${broadcasterId}`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Client-Id': clientId
        }
    });

    if (!response.ok) return [];
    const data = await response.json();
    return data.data as BadgeSet[];
};
