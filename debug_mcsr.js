
const fetch = require('node-fetch');

async function debugMCSR() {
    try {
        console.log("Fetching Leaderboard...");
        const response = await fetch('https://api.mcsrranked.com/leaderboard?count=50');
        const data = await response.json();
        const users = data.data.users;
        
        console.log(`Fetched ${users.length} users.`);
        
        // Check first user
        console.log("First User:", JSON.stringify(users[0], null, 2));

        // fetch details for first user
        console.log(`Fetching details for ${users[0].nickname}...`);
        const userDetailsRes = await fetch(`https://api.mcsrranked.com/users/${users[0].nickname}`);
        const userDetails = await userDetailsRes.json();
        console.log("User Details:", JSON.stringify(userDetails.data, null, 2));

        // Check lengths of twitch names
        const names = [];
        for(const u of users) {
             const dRes = await fetch(`https://api.mcsrranked.com/users/${u.nickname}`);
             const d = await dRes.json();
             if(d.data.connections.twitch) {
                 names.push(d.data.connections.twitch.name);
             }
        }
        console.log("Twitch Names:", names);
        console.log("Longest name:", names.reduce((a, b) => a.length > b.length ? a : b, ""));

    } catch (e) {
        console.error(e);
    }
}

debugMCSR();
