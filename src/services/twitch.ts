const BASE_URL = 'https://api.twitch.tv/helix';

export const getAuthUrl = (clientId: string) => {
  const redirectUri = window.location.origin;
  const scopes = [
    'user:read:email', // Basic info
    'chat:read',       // Read chat
    'chat:edit',       // Send messages
    'channel:moderate', // View moderation actions
    'moderator:manage:banned_users', // Ban/Timeout
    'moderator:manage:chat_messages', // Delete messages
    'user:read:follows', // Read follows
  ].join(' ');

  return `https://id.twitch.tv/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent(scopes)}`;
};

export const parseHash = () => {
  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);
  return params.get('access_token');
};

export const validateToken = async (token: string) => {
  const response = await fetch('https://id.twitch.tv/oauth2/validate', {
    headers: {
      'Authorization': `OAuth ${token}`
    }
  });
  if (!response.ok) {
    throw new Error('Token validation failed');
  }
  return response.json();
};

export const fetchUser = async (token: string, clientId: string) => {
  const response = await fetch(`${BASE_URL}/users`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Client-Id': clientId
    }
  });
  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }
  const data = await response.json();
  return data.data[0];
};

export const getUserByLogin = async (login: string, token: string, clientId: string) => {
  const response = await fetch(`${BASE_URL}/users?login=${login}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Client-Id': clientId
    }
  });
  if (!response.ok) {
    throw new Error('Failed to fetch user by login');
  }
  const data = await response.json();
  return data.data[0];
};
export const getUsersById = async (ids: string[], accessToken: string, clientId: string) => {
    if (ids.length === 0) return [];
    
    // Deduplicate
    const uniqueIds = [...new Set(ids)];
    const chunkSize = 100;
    let allUsers: any[] = [];

    for (let i = 0; i < uniqueIds.length; i += chunkSize) {
        const chunk = uniqueIds.slice(i, i + chunkSize);
        const params = new URLSearchParams();
        chunk.forEach(id => params.append('id', id));
        
        const response = await fetch(`${BASE_URL}/users?${params.toString()}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Client-Id': clientId
            }
        });

        if (response.ok) {
            const data = await response.json();
            allUsers = [...allUsers, ...data.data];
        } else {
             console.warn('Failed to fetch users chunk by ID');
        }
    }
    return allUsers;
};

export const getStreams = async (
    idsOrLogins: string[], 
    accessToken: string, 
    clientId: string, 
    queryType: 'user_id' | 'user_login' = 'user_id'
) => {
    if (idsOrLogins.length === 0) return [];
    
    // Deduplicate
    const uniqueItems = [...new Set(idsOrLogins)];
    const chunkSize = 100;
    let allStreams: any[] = [];
    
    for (let i = 0; i < uniqueItems.length; i += chunkSize) {
        const chunk = uniqueItems.slice(i, i + chunkSize);
        const params = new URLSearchParams();
        chunk.forEach(item => params.append(queryType, item));
        
        const response = await fetch(`${BASE_URL}/streams?${params.toString()}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Client-Id': clientId
            }
        });

        if (response.ok) {
             const data = await response.json();
             allStreams = [...allStreams, ...data.data];
        } else {
             console.warn(`Failed to fetch streams chunk: ${response.status}`);
        }
    }

    return allStreams;
};

export const searchChannels = async (query: string, accessToken: string, clientId: string) => {
    const response = await fetch(`${BASE_URL}/search/channels?query=${encodeURIComponent(query)}&first=5`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Client-Id': clientId
        }
    });

    if (!response.ok) {
        throw new Error('Failed to search channels');
    }

    const data = await response.json();
    return data.data;
};

export const getUsers = async (logins: string[], accessToken: string, clientId: string) => {
    if (logins.length === 0) return [];
    
    // Deduplicate
    const uniqueLogins = [...new Set(logins)];
    const chunkSize = 100;
    let allUsers: any[] = [];

    for (let i = 0; i < uniqueLogins.length; i += chunkSize) {
        const chunk = uniqueLogins.slice(i, i + chunkSize);
        const params = new URLSearchParams();
        chunk.forEach(login => params.append('login', login));
        
        // Ensure we don't exceed URL length limits roughly, though 100 logins should be fine usually.
        const response = await fetch(`${BASE_URL}/users?${params.toString()}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Client-Id': clientId
            }
        });
    
        if (response.ok) {
            const data = await response.json();
            allUsers = [...allUsers, ...data.data];
        } else {
            console.warn('Failed to fetch users chunk');
        }
    }
    
    return allUsers;
};

export const getUserFollows = async (userId: string, accessToken: string, clientId: string) => {
    const response = await fetch(`${BASE_URL}/channels/followed?user_id=${userId}&first=100`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Client-Id': clientId
        }
    });

    if (!response.ok) {
        console.warn('Failed to fetch user follows');
        return [];
    }

    const data = await response.json();
    return data.data; 
};
