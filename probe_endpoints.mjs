
import fetch from 'node-fetch';

async function probe() {
    const endpoints = [
        'https://api.mcsrranked.com/active-matches',
        'https://api.mcsrranked.com/active',
        'https://api.mcsrranked.com/live',
        'https://api.mcsrranked.com/matches/live',
        'https://api.mcsrranked.com/matches/active',
        'https://api.mcsrranked.com/record-matches'
    ];


    const fs = await import('fs');
    let output = '';
    const log = (msg) => { console.log(msg); output += msg + '\n'; };

    for (const url of endpoints) {
        try {
            const res = await fetch(url);
            log(`${url}: ${res.status}`);
            if (res.ok) {
                 const json = await res.json();
                 log(`  -> Data keys: ${Object.keys(json)}`);
                 if(json.data) log(`  -> Data keys (inside data): ${Object.keys(json.data)}`);
                 if(Array.isArray(json.data)) log(`  -> Data count: ${json.data.length}`);
            }
        } catch (e) {
            log(`${url}: Error ${e.message}`);
        }
    }
    
    fs.writeFileSync('probe_output.txt', output);


    // Check detailed stats for a known user (Feinberg or similar)
    try {
        const nick = 'Feinberg';
        const url = `https://api.mcsrranked.com/users/${nick}`; // Standard
        const res = await fetch(url);
        const json = await res.json();
        console.log(`User ${nick} keys:`, Object.keys(json.data));
    } catch(e) {}
}

probe();
