
async function debugMCSR() {
    try {
        const response = await fetch('https://api.mcsrranked.com/leaderboard?count=5');
        const data = await response.json();
        const users = data.data.users;
        
        for(const u of users) {
             const dRes = await fetch(`https://api.mcsrranked.com/users/${u.nickname}`);
             const d = await dRes.json();
             if(d.data.connections.twitch) {
                 console.log("User:", u.nickname);
                 console.log("UUID:", u.uuid);
                 console.log("Twitch:", JSON.stringify(d.data.connections.twitch, null, 2));
             }
        }

    } catch (e) {
        console.error(e);
    }
}

debugMCSR();
