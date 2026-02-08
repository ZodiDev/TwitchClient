
const fetch = require('node-fetch'); // Assuming node-fetch is available or using global fetch in newer node

async function debugBeefSalad() {
    try {
        console.log("Fetching BeefSalad...");
        const response = await fetch('https://api.mcsrranked.com/users/BeefSalad');
        const data = await response.json();
        
        console.log("Data:", JSON.stringify(data.data, null, 2));

        if (data.data.connections.twitch) {
            console.log("Twitch ID Type:", typeof data.data.connections.twitch.id);
            console.log("Twitch ID Value:", data.data.connections.twitch.id);
            console.log("Twitch Name:", data.data.connections.twitch.name);
        } else {
            console.log("No twitch connection");
        }
        
        console.log("Fetching Top 5 users to check IDs...");
        const lbRes = await fetch('https://api.mcsrranked.com/leaderboard?count=5');
        const lb = await lbRes.json();
        
        for (const u of lb.data.users) {
            const uRes = await fetch(`https://api.mcsrranked.com/users/${u.nickname}`);
            const uData = await uRes.json();
             if (uData.data.connections.twitch) {
                console.log(`${u.nickname} -> ID: ${uData.data.connections.twitch.id} (${typeof uData.data.connections.twitch.id})`);
            }
        }

    } catch (e) {
        console.error(e);
    }
}

debugBeefSalad();
