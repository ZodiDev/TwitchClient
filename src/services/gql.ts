

const GQL_ENDPOINT = import.meta.env.PROD ? 'https://gql.twitch.tv/gql' : '/gql';
const DEFAULT_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko'; // Fallback to web client

interface GQLResponse<T> {
  data: T;
  errors?: any[];
  error?: string;
  message?: string;
}

export const gqlRequest = async <T>(query: string, variables: any, accessToken?: string, clientId?: string): Promise<T> => {
  const headers: Record<string, string> = {
    'Client-Id': clientId || DEFAULT_CLIENT_ID,
    'Content-Type': 'application/json',
  };

  if (accessToken) {
    headers['Authorization'] = `OAuth ${accessToken}`;
  }

  console.log(`[GQL] Requesting ${GQL_ENDPOINT} with Client-ID: ${headers['Client-Id']}`);

  try {
      const response = await fetch(GQL_ENDPOINT, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables }),
      });

      const text = await response.text();
      let json: GQLResponse<T>;
      
      try {
        json = JSON.parse(text);
      } catch (e) {
        throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
      }

      if (json.errors) {
        console.error('[GQL] Errors:', json.errors);
        throw new Error(json.errors[0].message);
      }
      
      if (json.error || json.message) {
         // console.error('[GQL] API Error:', json); // Silenced to allow catch block to filter
         throw new Error(json.message || json.error);
      }

      if (!json.data) {
         console.error('[GQL] No data returned:', json);
         throw new Error('No data returned from GQL');
      }

      return json.data;
  } catch (err: any) {
      if (err.message && (err.message.includes('Client-ID') || err.message.includes('Authorization'))) {
        console.warn('[GQL] Access Denied (Expected for 3rd party clients):', err.message);
        return null as any; // Return null so the UI just shows empty state
      }
      console.error('[GQL] Network/Parse Error:', err);
      throw err;
  }
};


