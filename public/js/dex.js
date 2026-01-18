document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    const dexGrid = document.getElementById("dex-grid");

    // We first need the user ID to fetch their specific collection
    // Fetch user ID from the /auth/me endpoint
    const fetchDexData = (userId = null) => {
        // Step 1: Fetch the master list of all available creatures
        fetchMethod(`${currentUrl}/creature`, (cStatus, allCreatures) => {
            if (cStatus !== 200) return;

            // Step 2: Fetch the user's personal collection if they are logged in
            const collectionUrl = userId ? `${currentUrl}/creature/all/${userId}` : null;
            
            const handleRender = (uStatus, userCollection) => {
                const dexGrid = document.getElementById("dex-grid");
                dexGrid.innerHTML = "";
                const ownedList = Array.isArray(userCollection) ? userCollection : [];

                allCreatures.forEach(species => {
                    const speciesRow = document.createElement("div");
                    speciesRow.className = "row mb-5 g-4"; 

                    for (let stage = 1; stage <= 3; stage++) {
                        // Updated Logic: Check if user owns this species at THIS stage OR a HIGHER stage
                        // If they own Stage 3, stages 1 and 2 will now return true for isOwned
                        const isOwned = ownedList.some(c => 
                            c.creature_id === species.creature_id && 
                            parseInt(c.stage) >= stage
                        );

                        const cardStatusClass = isOwned ? "unlocked" : "locked";
                        const imageName = `${species.name.toLowerCase()}_${stage}`;

                        speciesRow.innerHTML += `
                            <div class="col-md-4">
                                <div class="dex-card-container ${cardStatusClass}">
                                    <img src="images/${imageName}.png" 
                                        alt="${species.name}" 
                                        class="dex-card-image" 
                                        onerror="this.src='images/logo.png'">
                                    <div class="fw-bold small text-white">${species.name.toUpperCase()}</div>
                                    <div class="text-muted dex-stage-label" style="font-size: 10px;">STAGE ${stage}</div>
                                    ${isOwned ? `<div class="mt-2 text-cyber" style="font-size: 8px;">[ OWNED ]</div>` : ''}
                                </div>
                            </div>
                        `;
                    }
                    dexGrid.appendChild(speciesRow);
                });
            };

            if (collectionUrl) {
                fetchMethod(collectionUrl, handleRender, "GET", null, token);
            } else {
                handleRender(200, []);
            }
        });
    };

    // Initialize logic: Get user ID first, then load the Dex
    if (token) {
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                fetchDexData(data.user.user_id);
            } else {
                fetchDexData();
            }
        }, "GET", null, token);
    } else {
        fetchDexData();
    }
});