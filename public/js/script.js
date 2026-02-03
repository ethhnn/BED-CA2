//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Index (Landing Page) Script
 * ---------------------------
 * Handles the main entry flow of the application:
 * - authentication check and user state initialization
 * - displaying the global leaderboard
 * - allowing eligible users to claim daily rewards
 * - onboarding new users with starter creature selection
 * - triggering tutorial flow after starter selection
 *
 * Uses Bootstrap modals and custom alert popups for user interaction.
 */

// Run logic only after the DOM is fully loaded
document.addEventListener("DOMContentLoaded", function () {
    const leaderboardBody = document.getElementById("leaderboard-body");
    const claimBtn = document.getElementById("claimRewardBtn"); 
    const token = localStorage.getItem("token"); 
    let currentUserId = null; 
    let isEligible = false; 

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

    // --- CHECK FOR TUTORIAL FLAG ---
    if (localStorage.getItem("needs_tutorial") === "true") {
        if (typeof runTutorial === "function") {
            runTutorial();
        }
    }

    // ==========================================
    // 1. LEADERBOARD LOGIC
    // ==========================================
    const displayLeaderboard = (status, data) => {
        if (status === 200) {
            leaderboardBody.innerHTML = "";
            isEligible = false; // Reset eligibility

            if (data.length === 0) {
                leaderboardBody.innerHTML = `<tr><td colspan="3" class="text-center">NO DATA FOUND...</td></tr>`;
                return;
            }

            data.forEach((user, index) => {
                const iconId = user.profile_pic || 1;
                
                // Check if current user is in Top 3
                if (currentUserId && index < 3 && user.user_id == currentUserId) {
                    isEligible = true;
                }

                const row = `
            <tr class="leaderboard-row align-middle">
                <td class="rank-col fw-bold text-center">${index + 1}</td> 
                
                <td class="text-uppercase">
                    <div class="d-flex align-items-center">
                        <img src="images/pfp_${iconId}.png" alt="Icon" 
                             class="rounded-circle border border-secondary me-3" 
                             style="width: 30px; height: 30px; object-fit: cover; background: #000;">
                        
                        <a href="playerProfile.html?id=${user.user_id || user.id || user.userId}" class="player-link text-decoration-none">
                            ${user.username}
                        </a>
                    </div>
                </td>
                
                <td class="text-end pts-glow">${user.points} PTS</td>
            </tr>`;
                leaderboardBody.innerHTML += row;
            });

        } else {
            leaderboardBody.innerHTML = `<tr><td colspan="3" class="text-center text-danger">CRITICAL ERROR: FAILED TO LOAD</td></tr>`;
        }
    };

    // ==========================================
    // 2. INITIAL FETCH & AUTH CHECK
    // ==========================================
    
    if (token) {
        fetchMethod(`${currentUrl}/auth/me`, (status, userData) => {
            if (status === 200 && userData.user) {
                currentUserId = userData.user.user_id;
                
                checkUserCreatures(currentUserId);
                
                fetchMethod(`${currentUrl}/users/leaderboard/top10`, displayLeaderboard);
            } else {
                fetchMethod(`${currentUrl}/users/leaderboard/top10`, displayLeaderboard);
            }
        }, "GET", null, token);
    } else {
        fetchMethod(`${currentUrl}/users/leaderboard/top10`, displayLeaderboard);
    }

    // ==========================================
    // 3. CLAIM REWARD HANDLER
    // ==========================================
    if (claimBtn) {
        claimBtn.addEventListener("click", () => {
            // Security Check
            if (!isEligible) {
                showAlert("ACCESS DENIED: YOU MUST RANK IN THE TOP 3 TO CLAIM REWARDS.", "SYSTEM WARNING");
                return;
            }

            fetchMethod(`${currentUrl}/users/claim`, (status, response) => {
                if (status === 200) {
                    
                    showAlert(`REWARD CLAIMED! YOU RECEIVED ITEM ID: ${response.item_id}`, "REWARD GRANTED");
                } else if (status === 409) {
                    
                    showAlert("ALREADY CLAIMED TODAY! COME BACK TOMORROW.", "ALREADY CLAIMED");
                } else {
                    
                    showAlert("ERROR: " + (response.message || "COULD NOT CLAIM"), "ERROR");
                }
            }, "PUT", null, token);
        });
    }

    // ==========================================
    // 4. EXISTING STARTER LOGIC
    // ==========================================
    const checkUserCreatures = (userId) => {
        fetchMethod(`${currentUrl}/creature/all/${userId}`, (status, data) => {
            if (status === 200 && Array.isArray(data) && data.length === 0) {
                initStarterSelection();
            }
        }, "GET", null, token);
    };

    const initStarterSelection = () => {
        fetchMethod(`${currentUrl}/creature`, (status, creatures) => {
            if (status === 200) {
                const carouselInner = document.getElementById("starter-carousel-inner");
                if (!carouselInner) return;

                carouselInner.innerHTML = "";

                creatures.forEach((creature, index) => {
                    const imgSrc = `images/${creature.name.toLowerCase()}_1.png`;
                    const activeClass = index === 0 ? "active" : "";

                    const slideHtml = `
                        <div class="carousel-item ${activeClass}">
                            <div class="d-flex flex-column align-items-center justify-content-center py-4">
                                <img src="${imgSrc}" class="pixelated-img mb-3" 
                                     style="height: 140px; width: auto; filter: drop-shadow(0 0 10px var(--cyber-blue));" 
                                     alt="${creature.name}" onerror="this.src='images/logo.png'">
                                <h2 class="text-white mb-2" style="font-size: 24px; text-shadow: 2px 2px 0 #000;">
                                    ${creature.name.toUpperCase()}
                                </h2>
                                <div class="px-5 mb-4" style="max-width: 100%;">
                                    <p class="small mb-0" style="color: var(--retro-blue); font-size: 9px; line-height: 1.6;">
                                        ${(creature.description || "").toUpperCase()}
                                    </p>
                                </div>
                                <div class="mb-4 p-2 w-75 mx-auto" style="background: #000; border: 2px solid #333;">
                                    <p class="text-muted mb-1" style="font-size: 7px; letter-spacing: 1px;">SPECIAL ABILITY</p>
                                    <p class="mb-0" style="color: var(--terminal-green); font-size: 10px;">
                                        ${(creature.benefit_type || "NONE").replace(/_/g, " ")}
                                    </p>
                                </div>
                                <button class="btn-pixel btn-blue w-50 choose-starter-btn" data-id="${creature.creature_id}">
                                    CHOOSE
                                </button>
                            </div>
                        </div>
                    `;
                    carouselInner.innerHTML += slideHtml;
                });

                const starterModalEl = document.getElementById('starterModal');
                if (starterModalEl) {
                    const starterModal = new bootstrap.Modal(starterModalEl);
                    starterModal.show();
                }

                document.querySelectorAll(".choose-starter-btn").forEach(btn => {
                    btn.addEventListener("click", function () {
                        const creatureId = this.getAttribute("data-id");
                        confirmStarter(creatureId);
                    });
                });
            }
        });
    };

    const confirmStarter = (creatureId) => {
        const data = { creature_id: creatureId };
        fetchMethod(`${currentUrl}/creature/start`, (status, response) => {
            if (status === 201) {
                
                showAlert("COMPANION ACQUIRED! WELCOME TO THE JOURNEY.", "SUCCESS");
                
                // Wait for modal close before reload
                const modalEl = document.getElementById('localAlertModal');
                modalEl.addEventListener('hidden.bs.modal', function () {
                    localStorage.setItem("needs_tutorial", "true");
                    window.location.reload(); 
                }, { once: true });

            } else {
                showAlert("ERROR: " + (response.message || "COULD NOT SELECT STARTER"), "ERROR");
            }
        }, "POST", data, token);
    };
});