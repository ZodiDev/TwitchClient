
import fetch from 'node-fetch';
import fs from 'fs';

async function dumpLive() {
    try {
        console.log("Fetching /live...");
        const res = await fetch('https://api.mcsrranked.com/live');
        const json = await res.json();
        fs.writeFileSync('debug_live.json', JSON.stringify(json, null, 2));
        console.log("Dumped to debug_live.json");
    } catch (e) {
        console.error(e);
    }
}
dumpLive();
