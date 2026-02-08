
async function debug() {
    try {
        console.log("Fetching Leaderboard...");
        const response = await fetch('https://api.mcsrranked.com/leaderboard?count=50');
        const data = await response.json();
        const users = data.data.users;
        console.log(`Ranked API returned ${users.length} users.`);
        
        const uuid = "4b36ea47addf4f84be657ece012f4c2c";
        console.log(`Checking Crafatar for ${uuid}...`);
        const crafatarRes = await fetch(`https://crafatar.com/avatars/${uuid}?size=64&overlay`);
        console.log(`Crafatar Status: ${crafatarRes.status}`);
        if(crafatarRes.ok) console.log("Crafatar OK");
        else console.log("Crafatar Failed");

    } catch (e) {
        console.error(e);
    }
}

debug();
