document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    const grid = document.getElementById("collection-grid");

    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    // --- CUSTOM POPUP LOGIC (Self-Contained) ---
    const injectModals = () => {
        if (!document.getElementById('localAlertModal')) {
            const html = `
            <div class="modal fade" id="localAlertModal" tabindex="-1" style="z-index: 10000;">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content bg-dark border-3 border-secondary rounded-0">
                        <div class="modal-header border-bottom border-secondary">
                            <h5 class="modal-title text-cyber" id="localAlertTitle">SYSTEM MESSAGE</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body text-white text-center py-4" id="localAlertBody" style="font-family: 'Courier New', monospace;"></div>
                        <div class="modal-footer border-top border-secondary justify-content-center">
                            <button type="button" class="btn-pixel btn-blue" data-bs-dismiss="modal">ACKNOWLEDGE</button>
                        </div>
                    </div>
                </div>
            </div>`;
            document.body.insertAdjacentHTML('beforeend', html);
        }
    };
    injectModals();

    const showAlert = (msg, title = "SYSTEM MESSAGE") => {
        document.getElementById('localAlertTitle').innerText = title.toUpperCase();
        document.getElementById('localAlertBody').innerText = msg.toUpperCase();
        new bootstrap.Modal(document.getElementById('localAlertModal')).show();
    };

    // --- MAIN LOGIC ---
    // 2. Fetch User ID -> Then Fetch Creatures
    fetchMethod(`${currentUrl}/auth/me`, (status, userData) => {
        if (status === 200 && userData.user) {
            loadCollection(userData.user.user_id);
        } else {
            console.error("Failed to fetch user data");
            grid.innerHTML = `<p class="text-danger text-center">ERROR LOADING PROFILE</p>`;
        }
    }, "GET", null, token);

    // 3. Load Creatures
    const loadCollection = (userId) => {
        fetchMethod(`${currentUrl}/creature/all/${userId}`, (status, creatures) => {
            if (status === 200) {
                renderCreatures(creatures);
            } else {
                grid.innerHTML = `<p class="text-center text-muted">NO CREATURES FOUND.</p>`;
            }
        }, "GET", null, token);
    };

    // 4. Render Logic
    const renderCreatures = (creatures) => {
        grid.innerHTML = "";

        if (creatures.length === 0) {
            grid.innerHTML = `<div class="col-12 text-center"><p class="text-muted">YOU HAVE NO COMPANIONS YET.</p></div>`;
            return;
        }

        creatures.forEach(creature => {
            const isActive = creature.is_active === 1;
            const btnHtml = isActive 
                ? `<button class="btn-pixel btn-blue w-100 disabled" style="opacity:0.5; cursor:default;">ACTIVE</button>`
                : `<button class="btn-pixel w-100 switch-btn" data-id="${creature.creature_id}">MAKE ACTIVE</button>`;
            
            const powerName = (creature.benefit_type || "NONE").replace(/_/g, " ");
            const val2 = creature.stage2_value || 0;
            const val3 = creature.stage3_value || 0;

            const html = `
                <div class="col-md-6 col-lg-4">
                    <div class="profile-card p-4 h-100 d-flex flex-column align-items-center justify-content-between ${isActive ? 'border-2 border-primary' : ''}">
                        
                        <div class="text-center mb-3">
                            <div class="mb-2 d-flex justify-content-center align-items-center" style="height: 120px;">
                                <img src="images/${creature.name.toLowerCase()}_${creature.stage}.png" 
                                     alt="${creature.name}" 
                                     class="pixelated-img"
                                     style="max-height: 100%; max-width: 100%; filter: drop-shadow(0 0 5px #000);"
                                     onerror="this.src='images/logo.png'">
                            </div>
                            <h3 class="text-cyber mb-1">${creature.name.toUpperCase()}</h3>
                            <p class="small text-muted mb-0">STAGE ${creature.stage}</p>
                        </div>

                        <div class="w-100 mb-4 p-3" style="background: rgba(0,0,0,0.3); border: 2px solid #333;">
                            <p class="small text-info mb-2 text-center text-decoration-underline">ABILITY: ${powerName}</p>
                            <div class="d-flex justify-content-between text-muted small" style="font-size: 9px;">
                                <span>STAGE 2: +${val2}%</span>
                                <span>STAGE 3: +${val3}%</span>
                            </div>
                        </div>

                        <div class="w-100 mt-auto">
                            ${btnHtml}
                        </div>
                    </div>
                </div>
            `;
            grid.innerHTML += html;
        });

        // Attach Event Listeners to Switch Buttons
        document.querySelectorAll(".switch-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                const creatureId = this.getAttribute("data-id");
                switchCreature(creatureId);
            });
        });
    };

    // 5. Switch Action
    const switchCreature = (creatureId) => {
        const data = { creature_id: creatureId };

        fetchMethod(`${currentUrl}/creature/switch`, (status, response) => {
            if (status === 200) {
                // REPLACED ALERT
                showAlert("COMPANION SWITCHED SUCCESSFULLY!", "SYSTEM UPDATE");
                // Small delay to let the user read the popup before reloading
                setTimeout(() => window.location.reload(), 1500);
            } else {
                // REPLACED ALERT
                showAlert("ERROR: " + (response.message || "COULD NOT SWITCH"), "ERROR");
            }
        }, "PUT", data, token);
    };
});