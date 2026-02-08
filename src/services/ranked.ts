export interface RankedPlayer {
    uuid: string;
    nickname: string;
    eloRate: number;
    eloRank: number;
    country: string;
}

export interface RankedUserDetail {
    uuid: string;
    nickname: string;
    connections: {
        twitch?: {
            id: string;
            name: string;
        };
        youtube?: {
             id: string;
             name: string;
        };
        discord?: {
             id: string;
             name: string;
        };
    };
}

export const getRankedLeaderboard = async (count: number = 50): Promise<RankedPlayer[]> => {
    try {
        const response = await fetch(`https://api.mcsrranked.com/leaderboard?count=${count}`);
        if (!response.ok) {
            throw new Error('Failed to fetch leaderboard');
        }
        const data = await response.json();
        return data.data.users;
    } catch (error) {
        console.error("Error fetching ranked leaderboard:", error);
        return [];
    }
};

export const getPlayerDetails = async (nickname: string): Promise<RankedUserDetail | null> => {
    try {
        const response = await fetch(`https://api.mcsrranked.com/users/${nickname}`);
        if (!response.ok) {
            // It's possible a user doesn't exist or error, just return null
            return null;
        }
        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error(`Error fetching details for ${nickname}:`, error);
        return null;
    }
};

export const getLiveMatches = async (): Promise<string[]> => {
    try {
        const response = await fetch('https://api.mcsrranked.com/live');
        if (!response.ok) {
            return [];
        }
        const data = await response.json();
        const activeUUIDs: string[] = [];
        if (data.data && data.data.liveMatches) {
            data.data.liveMatches.forEach((match: any) => {
                if (match.data) {
                    Object.keys(match.data).forEach(uuid => {
                        // Normalize UUID (remove dashes if any) to match simpler comparison
                        activeUUIDs.push(uuid.replace(/-/g, ''));
                    });
                }
            });
        }
        return activeUUIDs;
    } catch (error) {
        console.error("Error fetching live matches:", error);
        return [];
    }
};
