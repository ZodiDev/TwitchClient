
async function scanForLiveMatch() {
    try {
        console.log("Fetching Leaderboard...");
        const lbRes = await fetch('https://api.mcsrranked.com/leaderboard?count=50');
        const lbData = await lbRes.json();
        const users = lbData.data.users;

        console.log(`Scanning ${users.length} users for match data...`);
        let foundMatch = false;

        const chunkSize = 5;
        for (let i = 0; i < users.length; i += chunkSize) {
            const chunk = users.slice(i, i + chunkSize);
            const promises = chunk.map(async (u) => {
                const url = `https://api.mcsrranked.com/users/${u.nickname}`;
                const res = await fetch(url);
                const data = await res.json();
                return { nickname: u.nickname, data: data.data };
            });

            const results = await Promise.all(promises);
            results.forEach(r => {
                const keys = Object.keys(r.data);
                if (keys.includes('current_match') || keys.includes('active_match') || keys.includes('match') || r.data.current_match) {
                    console.log(`FOUND MATCH DATA for ${r.nickname}!`);
                    console.log("Keys:", keys);
                    if(r.data.current_match) console.log("current_match:", JSON.stringify(r.data.current_match, null, 2));
                    if(r.data.active_match) console.log("active_match:", JSON.stringify(r.data.active_match, null, 2));
                    foundMatch = true;
                }
            });
            
            if (foundMatch) break; // formatting cleanliness
        }

        if (!foundMatch) console.log("No specific 'current_match' field found in top 50.");

    } catch (e) {
        console.error(e);
    }
}

scanForLiveMatch();
