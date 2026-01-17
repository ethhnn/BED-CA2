document.addEventListener("DOMContentLoaded", function () {
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('id'); 
    const token = localStorage.getItem("token");

    if (!userId) {
        window.location.href = "index.html";
        return;
    }

    // Fetch User Stats (Username, Points, Role)
    // Now hits the new GET /users/:user_id endpoint
    fetchMethod(`${currentUrl}/users/${userId}`, (status, data) => {
        if (status === 200 && data && data.length > 0) {
            const user = data[0]; // Access the first index of the array
            document.getElementById("player-username").innerText = user.username.toUpperCase();
            document.getElementById("player-points").innerText = `${user.points} PTS`;
            document.getElementById("player-role").innerText = user.role.toUpperCase();
        } else {
            document.getElementById("player-username").innerText = "PLAYER NOT FOUND";
        }
    });

    // 2. Fetch Full Collection 
    // This endpoint requires the token provided in the 5th argument of fetchMethod
    fetchMethod(`${currentUrl}/creature/all/${userId}`, (status, data) => {
        const list = document.getElementById("creature-list");
        list.innerHTML = ""; // Clear the "Synchronizing..." message

        if (status === 200 && Array.isArray(data) && data.length > 0) {
            data.forEach(creature => {
                // creature.is_active is returned as 1 or 0 from the model
                const isActive = Number(creature.is_active) === 1; 
                const itemClass = isActive ? "unlocked" : "locked";
                
                list.innerHTML += `
                    <div class="creature-card-mini">
                        <div class="dex-item ${itemClass} p-3">
                            <img src="https://via.placeholder.com/84?text=${creature.name[0]}" class="pixelated-img mb-2">
                            <div class="fw-bold">${creature.name.toUpperCase()}</div>
                            <div class="small text-muted">STAGE ${creature.stage}</div>
                            ${isActive ? '<div class="mt-2 text-success" style="font-size:8px;">[ ACTIVE ]</div>' : ''}
                        </div>
                    </div>`;
            });
        } else if (status === 401) {
            list.innerHTML = '<p class="text-center text-danger">LOGIN REQUIRED TO VIEW COLLECTION</p>';
        } else {
            list.innerHTML = '<p class="text-center text-muted">NO CREATURES FOUND IN THIS COLLECTION.</p>';
        }
    }, "GET", null, token); 
});