//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Creature Dex Script
 * -------------------
 * Displays the full creature dex (all species and stages).
 * If the user is logged in:
 *  - owned creatures and unlocked stages are highlighted
 *  - earlier stages are auto-unlocked if a higher stage is owned
 * If not logged in:
 *  - dex is shown in locked (view-only) mode
 */

document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    const dexGrid = document.getElementById("dex-grid");

    // ==========================
    // MAIN DATA FETCH FLOW
    // ==========================

     /**
     * Fetches all creatures and optionally merges with the user's collection
     * @param {number|null} userId - Logged-in user's ID (null for guest view)
     */
    const fetchDexData = (userId = null) => {
        // Step 1: Fetch the master list of all available creature species
        fetchMethod(`${currentUrl}/creature`, (cStatus, allCreatures) => {
            if (cStatus !== 200) return;

            // Step 2: If logged in, fetch the user's owned creature collection
            const collectionUrl = userId ? `${currentUrl}/creature/all/${userId}` : null;

            /**
             * Renders the dex grid using:
             * - full creature species list
             * - user's owned creatures (if any)
             */
            const handleRender = (uStatus, userCollection) => {
                const dexGrid = document.getElementById("dex-grid");
                dexGrid.innerHTML = "";
                // Normalize owned creatures list
                const ownedList = Array.isArray(userCollection) ? userCollection : [];

                // Loop through each creature species
                allCreatures.forEach(species => {
                    const speciesRow = document.createElement("div");
                    speciesRow.className = "row mb-5 g-4"; 

                    // Render all 3 evolution stages per species
                    for (let stage = 1; stage <= 3; stage++) {

                        /**
                         * A stage is considered unlocked if:
                         * - user owns this creature at this stage OR
                         * - user owns a higher stage of this creature
                         */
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

            // Fetch user collection if logged in, else render dex in locked mode
            if (collectionUrl) {
                fetchMethod(collectionUrl, handleRender, "GET", null, token);
            } else {
                handleRender(200, []);
            }
        });
    };

    // ==========================
    // INITIAL PAGE LOAD
    // ==========================

    // If logged in, fetch user ID first, then load dex
    if (token) {
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                fetchDexData(data.user.user_id);
            } else {
                fetchDexData();// fallback to guest view
            }
        }, "GET", null, token);
    } else {
        fetchDexData();// Guest view (no ownership data)
    }
});