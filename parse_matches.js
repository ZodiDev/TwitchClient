
const fs = require('fs');
try {
    const data = fs.readFileSync('debug_matches_full.json', 'utf8');
    const matches = JSON.parse(data);
    
    console.log(`Scanning ${matches.length} matches...`);
    
    const potentialActive = matches.filter(m => {
        // Condition for active?
        // Maybe result is null?
        if (!m.result) return true;
        // Maybe result.time is -1?
        if (m.result.time === -1) return true;
        // Maybe date is very recent (like now) and result is null? 
        // But date is start time.
        return false;
    });
    
    console.log(`Found ${potentialActive.length} potential active matches.`);
    if (potentialActive.length > 0) {
        console.log("Sample Active:", JSON.stringify(potentialActive[0], null, 2));
    } else {
        console.log("No active matches found in the dump.");
    }
    
    // Check if there is a 'completed' field?
    const firstMatch = matches[0];
    console.log("First Match Keys:", Object.keys(firstMatch));

} catch (e) {
    console.error(e);
}
