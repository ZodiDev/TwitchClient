
async function inspectMatches() {
    try {
        console.log("Fetching global matches...");
        const res = await fetch('https://api.mcsrranked.com/matches');
        const json = await res.json();
        

        const fs = await import('fs');
        if (json.data && json.data.length > 0) {
            fs.writeFileSync('debug_matches_full.json', JSON.stringify(json.data, null, 2));
            console.log("Wrote full match data to debug_matches_full.json");
        } else {
            console.log("No active matches found or empty data.");
        }

    } catch (e) {
        console.error(e);
    }
}

inspectMatches();
