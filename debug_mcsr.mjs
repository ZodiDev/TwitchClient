
async function debugMCSR() {
    try {
        console.log("Fetching Leaderboard...");
        const response = await fetch('https://api.mcsrranked.com/leaderboard?count=50');
        const data = await response.json();
        const users = data.data.users;
        
        console.log(`Fetched ${users.length} users.`);

        const twitchNames = [];
        for(const u of users) {
             const dRes = await fetch(`https://api.mcsrranked.com/users/${u.nickname}`);
             const d = await dRes.json();
             if(d.data.connections.twitch) {
                 const name = d.data.connections.twitch.name;
                 twitchNames.push(name);
                 if (name.length > 25) console.log(`WARNING: Long name: ${name}`);
                 if (!/^[a-zA-Z0-9_]+$/.test(name)) console.log(`WARNING: Invalid chars in name: ${name}`);
             }
        }
        console.log(`Found ${twitchNames.length} twitch names.`);
        console.log(twitchNames);

    } catch (e) {
        console.error(e);
    }
}

debugMCSR();
