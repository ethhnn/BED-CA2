// public/js/playerProfile.js

document.addEventListener("DOMContentLoaded", function () {
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('id'); 
    const token = localStorage.getItem("token");

    // Strictly check for the ID from the URL (Leaderboard mode)
    if (!userId || userId === "undefined" || userId === "null") {
        window.location.href = "index.html";
        return;
    }

    // 1. Fetch User Stats (Username, Points, Role)
    // We pass the token as the 5th argument so the backend authorizes the request
    fetchMethod(`${currentUrl}/users/${userId}`, (status, data) => {
        // Handle both array [user] and object {user} responses
        const user = Array.isArray(data) ? data[0] : data;

        if (status === 200 && user && (user.username || user.user_id)) {
            document.getElementById("player-username").innerText = (user.username || "UNKNOWN").toUpperCase();
            document.getElementById("player-points").innerText = `${user.points || 0} PTS`;
            document.getElementById("player-role").innerText = (user.role || "USER").toUpperCase();
        } else {
            document.getElementById("player-username").innerText = "PLAYER NOT FOUND";
            console.error("Player render failed:", data);
        }
    }, "GET", null, token);

    // 2. Fetch Full Collection
    // UPDATED: Added 'true' as the 6th argument to suppress the Session Timeout modal
    fetchMethod(`${currentUrl}/creature/all/${userId}`, (status, data) => {
        const list = document.getElementById("creature-list");
        list.innerHTML = ""; // Clear loading message

        if (status === 200 && Array.isArray(data) && data.length > 0) {
            data.forEach(creature => {
                const isActive = Number(creature.is_active) === 1; 
                const itemClass = isActive ? "unlocked" : "locked";
                
                const imageName = `${creature.name.toLowerCase()}_${creature.stage}`;

                list.innerHTML += `
                <div class="creature-card-mini">
                    <div class="dex-item ${itemClass} p-3">
                        <img src="images/${imageName}.png" 
                            class="pixelated-img mb-2"
                            onerror="this.src='images/logo.png'">
                        <div class="fw-bold">${creature.name.toUpperCase()}</div>
                        <div class="small text-muted">STAGE ${creature.stage}</div>
                        ${isActive ? '<div class="mt-2 text-success" style="font-size:8px;">[ ACTIVE ]</div>' : ''}
                    </div>
                </div>`;
            });
        } else if (status === 401) {
            // Now this message will appear instead of the page being blocked!
            list.innerHTML = '<p class="text-center text-danger" style="text-shadow: 1px 1px 0 #000;">LOGIN REQUIRED TO VIEW COLLECTION</p>';
        } else {
            list.innerHTML = '<p class="text-center text-muted">NO CREATURES FOUND IN THIS COLLECTION.</p>';
        }
    }, "GET", null, token, true); // <--- 'true' here suppresses the global modal
});