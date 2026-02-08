
async function debugBeefSalad() {
    try {
        console.log("Fetching BeefSalad...");
        const response = await fetch('https://api.mcsrranked.com/users/BeefSalad');
        const data = await response.json();
        
        console.log("Data:", JSON.stringify(data.data, null, 2));

        if (data.data.connections.twitch) {
            console.log("Twitch ID Type:", typeof data.data.connections.twitch.id);
            console.log("Twitch ID Value:", data.data.connections.twitch.id);
            console.log("Twitch Name:", data.data.connections.twitch.name);
        } else {
            console.log("No twitch connection");
        }
        
    } catch (e) {
        console.error(e);
    }
}

debugBeefSalad();
