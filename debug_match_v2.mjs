
async function checkMatchStatus() {
    try {
        const lbRes = await fetch('https://api.mcsrranked.com/leaderboard?count=1');
        const lbData = await lbRes.json();
        const nickname = lbData.data.users[0].nickname; // likely 'Feinberg' or 'BeefSalad'
        console.log(`Checking full details for ${nickname}...`);

        const userRes = await fetch(`https://api.mcsrranked.com/users/${nickname}`);
        const userData = await userRes.json();
        console.log(JSON.stringify(userData.data, null, 2));

        console.log("Checking global matches endpoint...");
        const globalMatchesRes = await fetch('https://api.mcsrranked.com/matches'); 
        // This might not exist or be protected, but worth a try.
        // Another potential endpoint: https://api.mcsrranked.com/record-matches (unlikely)
        
        if(globalMatchesRes.ok) {
            const globalData = await globalMatchesRes.json();
            console.log("Global Matches Found:", globalData.data?.length || "No count");
        } else {
            console.log("Global matches endpoint failed:", globalMatchesRes.status);
        }

    } catch (e) {
        console.error(e);
    }
}

checkMatchStatus();
