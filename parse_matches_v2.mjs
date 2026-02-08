
import fs from 'fs';
import fetch from 'node-fetch'; // Might not be available in node environment without package.json, so use global fetch if node 18+

async function run() {
    try {
        const data = fs.readFileSync('debug_matches_full.json', 'utf8');
        const matches = JSON.parse(data);
        
        console.log(`Scanning ${matches.length} matches...`);
        
        const potentialActive = matches.filter(m => {
            if (!m.result || m.result.time === null || m.result.time < 0) return true;
            if (m.result.uuid === null && m.forfeited === false) return true;
            return false;
        });
        
        console.log(`Found ${potentialActive.length} potential active matches in dump.`);
        if (potentialActive.length > 0) {
            console.log("Sample Active:", JSON.stringify(potentialActive[0], null, 2));
        }

        // Check live-matches endpoint
        console.log("Checking /live-matches...");
        const res = await fetch('https://api.mcsrranked.com/live-matches');
        if (res.ok) {
             const live = await res.json();
             console.log("Live Matches Endpoint Exists! Count:", live.data?.length);
        } else {
             console.log("Live matches endpoint failed:", res.status);
        }

    } catch (e) {
        console.error(e);
    }
}

run();
