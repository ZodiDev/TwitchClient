
async function checkMatchStatus() {
    try {
        console.log("Fetching Leaderboard for nickname...");
        const lbRes = await fetch('https://api.mcsrranked.com/leaderboard?count=1');
        const lbData = await lbRes.json();
        const nickname = lbData.data.users[0].nickname;
        console.log(`Checking status for ${nickname}...`);

        const userRes = await fetch(`https://api.mcsrranked.com/users/${nickname}`);
        const userData = await userRes.json();
        console.log("User Data Keys:", Object.keys(userData.data));
        console.log("Connections:", userData.data.connections);
        
        // Check for specific match info
        if (userData.data.current_match) console.log("current_match found:", userData.data.current_match);
        if (userData.data.status) console.log("status found:", userData.data.status);

        // Also check if there is a 'live' endpoint or similar
        console.log("Checking /matches/active or similar...");
        // This is a guess based on common API patterns for MCSR Ranked
        // Actually, let's try to fetch recent matches to see structure
        const matchesRes = await fetch(`https://api.mcsrranked.com/users/${nickname}/matches?type=1&page=0&count=1`);
        if(matchesRes.ok) {
            const matchesData = await matchesRes.json();
            console.log("Matches Endpoint OK. Sample:", matchesData.data[0]);
        }
        
    } catch (e) {
        console.error(e);
    }
}

checkMatchStatus();
