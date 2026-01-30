//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * User Profile Page Script
 * ------------------------
 * Handles all user profile features after login:
 * - authentication guard (redirects to login if no token)
 * - loads user info (username, points, profile picture)
 * - loads active creature + evolution / next companion UI
 * - loads completion logs with "load more" pagination
 * - updates username
 * - updates password (then forces re-login)
 * - changes profile picture (PFP)
 * - chooses next companion after reaching max stage
 * - deletes account with confirmation
 *
 * Uses Bootstrap modals + custom alert/confirm popups.
 */

document.addEventListener("DOMContentLoaded", function () {
    // =========================
    // 1) AUTH GUARD + VARIABLES
    // =========================
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "loginUser.html"; return; }

    const warningCard = document.getElementById("warningCard");
    const warningText = document.getElementById("warningText");
    let allLogs = []; 
    let visibleCount = 13; 

    // ==========================================
    // 2) CUSTOM POPUP SYSTEM (ALERT + CONFIRM)
    // ==========================================
    const injectModals = () => {
        // Inject only once (shared across pages)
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
            </div>
            <div class="modal fade" id="localConfirmModal" tabindex="-1" style="z-index: 10001;">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content bg-dark border-3 border-danger rounded-0">
                        <div class="modal-header border-bottom border-danger">
                            <h5 class="modal-title text-danger" id="localConfirmTitle">CONFIRM ACTION</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body text-white text-center py-4" id="localConfirmBody" style="font-family: 'Courier New', monospace;"></div>
                        <div class="modal-footer border-top border-danger justify-content-center">
                            <button type="button" class="btn-pixel btn-secondary me-3" data-bs-dismiss="modal">CANCEL</button>
                            <button type="button" class="btn-pixel btn-red" id="localConfirmYesBtn">PROCEED</button>
                        </div>
                    </div>
                </div>
            </div>`;
            document.body.insertAdjacentHTML('beforeend', html);
        }
    };
    injectModals();

    // Show 1-button alert modal
    const showAlert = (msg, title = "SYSTEM MESSAGE") => {
        document.getElementById('localAlertTitle').innerText = title.toUpperCase();
        document.getElementById('localAlertBody').innerText = msg.toUpperCase();
        new bootstrap.Modal(document.getElementById('localAlertModal')).show();
    };

    // Show confirm modal and run callback if user presses "PROCEED"
    const showConfirm = (msg, onConfirm) => {
        document.getElementById('localConfirmBody').innerText = msg.toUpperCase();
        const yesBtn = document.getElementById('localConfirmYesBtn');
        
        // Remove old listeners by cloning the button
        const newBtn = yesBtn.cloneNode(true);
        yesBtn.parentNode.replaceChild(newBtn, yesBtn);
        
        const modal = new bootstrap.Modal(document.getElementById('localConfirmModal'));
        modal.show();

        newBtn.addEventListener('click', () => {
            modal.hide();
            if (onConfirm) onConfirm();
        });
    };

    // =========================
    // 3) LOAD USER + UI SETUP
    // =========================
    const loadUserData = () => {
        // Fetch current user (JWT-protected)
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                const user = data.user;
                // Fill user info
                const displayUser = document.getElementById("display-username");
                const displayPoints = document.getElementById("display-points");
                const editUsernameInput = document.getElementById("edit-username");
                const profilePic = document.getElementById("profile-pic-display");

                if (displayUser) displayUser.innerText = user.username.toUpperCase();
                if (displayPoints) displayPoints.innerText = `${user.points ?? 0} PTS`;
                if (editUsernameInput) editUsernameInput.value = user.username;
                
                // Set profile picture preview
                if (profilePic) {
                    const iconId = user.profile_pic || 1; 
                    profilePic.src = `images/pfp_${iconId}.png`;
                }
                
                // Load creature + logs
                loadActiveCreature(user.user_id);
                loadCompletionLogs();
            }
        }, "GET", null, token);
    };

    // =======================================
    // 4) ACTIVE CREATURE DISPLAY + EVOLUTION
    // =======================================
    const loadActiveCreature = (userId) => {
        fetchMethod(`${currentUrl}/creature/${userId}`, (status, creature) => {
            const container = document.getElementById("active-creature-container");
            const evoControls = document.getElementById("evolution-controls"); // evolve button block
            const nextControls = document.getElementById("next-companion-controls");// next companion block
            
            if (status === 200 && creature) {
                const imageName = `${creature.name.toLowerCase()}_${creature.stage}`;
                
                // Render active creature card
                if (container) {
                    container.innerHTML = `
                        <img src="images/${imageName}.png" 
                            alt="${creature.name}" 
                            class="pixelated-img mb-3 border border-secondary p-2"
                            onerror="this.src='images/logo.png'">
                        <h4 class="text-white">${creature.name.toUpperCase()}</h4>
                        <p class="small text-cyber mb-2">STAGE ${creature.stage}</p>
                        <div class="progress bg-dark border border-secondary mb-1" style="height: 10px;">
                            <div class="progress-bar bg-success" style="width: ${creature.daily_satisfaction}%"></div>
                        </div>
                        <p class="small text-muted" style="font-size: 8px;">SATISFACTION: ${creature.daily_satisfaction}/100</p>
                    `;
                }

                // Toggle controls based on stage (stage 3 -> allow choosing new companion)
                if (creature.stage < 3) {
                    if (evoControls) evoControls.classList.remove("d-none");
                    if (nextControls) nextControls.classList.add("d-none");
                } else {
                    if (evoControls) evoControls.classList.add("d-none");
                    if (nextControls) nextControls.classList.remove("d-none");
                }

            } else {
                // No active creature -> hide controls
                if (container) container.innerHTML = `<p class="small text-muted">NO ACTIVE CREATURE FOUND</p>`;
                if (evoControls) evoControls.classList.add("d-none");
                if (nextControls) nextControls.classList.add("d-none");
            }
        }, "GET", null, token);
    };

    // ==========================================
    // 5) COMPLETION LOGS (PAGINATION: LOAD MORE)
    // ==========================================
    const renderLogs = () => {
        const tableBody = document.getElementById("completion-log-body");
        const loadMoreBtnContainer = document.getElementById("load-more-container");
        
        if (tableBody) tableBody.innerHTML = ""; 

        const logsToShow = allLogs.slice(0, visibleCount);

        if (tableBody) {
            if (logsToShow.length > 0) {
                tableBody.innerHTML = logsToShow.map(log => {
                    // Split "Title - Description" format into 2 columns
                    const parts = (log.description || "").split(' - ');
                    const title = parts[0] || "UNKNOWN";
                    const descriptionText = parts[1] || "N/A";

                    return `
                        <tr class="leaderboard-row align-middle">
                            <td class="small text-white">${title.toUpperCase()}</td>
                            <td class="small text-muted">${descriptionText.toUpperCase()}</td>
                            <td class="small text-info">${(log.details || "NONE").toUpperCase()}</td>
                            <td class="pts-glow">${log.points} PTS</td>
                            <td class="text-end text-light small">${new Date(log.completed_at).toLocaleDateString()}</td>
                        </tr>
                    `;
                }).join('');
            } else {
                tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-5">NO RECENT ACTIVITY</td></tr>`;
            }
        }

        // Show/Hide the "Load More" container
        if (loadMoreBtnContainer) {
            if (visibleCount < allLogs.length) {
                loadMoreBtnContainer.classList.remove("d-none");
            } else {
                loadMoreBtnContainer.classList.add("d-none");
            }
        }
    };

    const loadCompletionLogs = () => {
        fetchMethod(`${currentUrl}/users/me/completions`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                allLogs = data; 
                renderLogs();
            }
        }, "GET", null, token);
    };


    // ======================
    // 6) UPDATE USERNAME
    // ======================
    const updateProfileBtn = document.getElementById("update-profile-btn");
    if (updateProfileBtn) {
        updateProfileBtn.addEventListener("click", function() {
            const newUsernameInput = document.getElementById("edit-username");
            const newUsername = newUsernameInput ? newUsernameInput.value.trim() : "";
            
            // Clear previous warning
            if (warningCard) warningCard.classList.add("d-none");

            // Front-end validation
            if (!newUsername) {
                if (warningCard && warningText) {
                    warningCard.classList.remove("d-none");
                    warningText.innerText = "ERROR: USERNAME CANNOT BE EMPTY.";
                }
                return;
            }

            // Get current points first (your backend expects username+points payload)  
            fetchMethod(`${currentUrl}/auth/me`, function(s, d) {
                if (s === 200 && d.user) {
                    const updateData = { 
                        username: newUsername, 
                        points: d.user.points 
                    };
                    
                    // Update profile
                    fetchMethod(`${currentUrl}/users/me`, function(status, response) {
                        if (status === 200) {
                            location.reload(); 
                        } else {
                            if (warningCard && warningText) {
                                warningCard.classList.remove("d-none");
                                warningText.innerText = response.message || "UPDATE FAILED";
                            }
                        }
                    }, "PUT", updateData, token);
                }
            }, "GET", null, token);
        });
    }

    // ======================
    // 7) EVOLVE CREATURE
    // ======================
    const evolveBtn = document.getElementById("evolve-btn");
    if (evolveBtn) {
        evolveBtn.addEventListener("click", function() {
            const errorText = document.getElementById("evo-error");
            if (errorText) errorText.classList.add("d-none");

            fetchMethod(`${currentUrl}/creature/evolve`, function(status, response) {
                if (status === 200) {
                    location.reload(); 
                } else {
                    if (errorText) {
                        errorText.innerText = (response.message || "EVOLUTION FAILED").toUpperCase();
                        errorText.classList.remove("d-none");
                    }
                }
            }, "PUT", null, token);
        });
    }

    
    // ======================
    // 8) UPDATE PASSWORD
    // ======================
    const updatePasswordBtn = document.getElementById("update-password-btn");
    if (updatePasswordBtn) {
        updatePasswordBtn.addEventListener("click", function() {
            const passwordInput = document.getElementById("edit-password");
            const confirmInput = document.getElementById("confirm-password");
            const password = passwordInput ? passwordInput.value : "";
            const confirmPassword = confirmInput ? confirmInput.value : "";

            if (warningCard) warningCard.classList.add("d-none");

            // Front-end validation
            if (!password || !confirmPassword) {
                if (warningCard && warningText) {
                    warningCard.classList.remove("d-none");
                    warningText.innerText = "DATA MISSING: FILL ALL TERMINAL FIELDS.";
                }
                return;
            }

            if (password !== confirmPassword) {
                if (warningCard && warningText) {
                    warningCard.classList.remove("d-none");
                    warningText.innerText = "PASSWORDS DO NOT MATCH!";
                }
                return;
            }

            if (password.length < 8) {
                if (warningCard && warningText) {
                    warningCard.classList.remove("d-none");
                    warningText.innerText = "SECURITY ERROR: PASSWORD TOO SHORT (MIN 8).";
                }
                return;
            }

            // Update password (backend hashes it via middleware)
            fetchMethod(`${currentUrl}/users/me/password`, function(status, response) {
                if (status === 200) {
                    showAlert("PASSWORD UPDATED. PLEASE RE-AUTHENTICATE.", "SECURITY UPDATE");
                    setTimeout(() => {
                        localStorage.removeItem("token");
                        window.location.href = "loginUser.html";
                    }, 2000);
                } else {
                    if (warningCard && warningText) {
                        warningCard.classList.remove("d-none");
                        warningText.innerText = response.message || "PASSWORD UPDATE FAILED.";
                    }
                }
            }, "PUT", { password: password }, token);
        });
    }

    // ==================================
    // 9) NEXT COMPANION (STAGE 3 ONLY)
    // ==================================
    const nextCompanionBtn = document.getElementById("next-companion-btn");
    if (nextCompanionBtn) {
        nextCompanionBtn.addEventListener("click", function() {
            // Load creature options for selection carousel
            fetchMethod(`${currentUrl}/creature`, (status, creatures) => {
                if (status === 200) {
                    const carouselInner = document.getElementById("starter-carousel-inner");
                    const modalError = document.getElementById("modal-error");
                    if (modalError) modalError.classList.add("d-none");
                    
                    if (carouselInner) {
                        carouselInner.innerHTML = "";
                        creatures.forEach((creature, index) => {
                            const imgSrc = `images/${creature.name.toLowerCase()}_1.png`;
                            const activeClass = index === 0 ? "active" : "";
                            const slideHtml = `
                                <div class="carousel-item ${activeClass}">
                                    <div class="d-flex flex-column align-items-center justify-content-center py-4">
                                        <img src="${imgSrc}" class="pixelated-img mb-3" 
                                             style="height: 120px; width: auto; filter: drop-shadow(0 0 10px var(--cyber-blue));" 
                                             alt="${creature.name}" onerror="this.src='images/logo.png'">
                                        <h2 class="text-white mb-1" style="font-size: 24px;">${creature.name.toUpperCase()}</h2>
                                        <div class="px-5 mb-4" style="max-width: 100%;">
                                            <p class="small mb-0" style="color: var(--retro-blue); font-size: 9px; line-height: 1.6;">
                                                ${(creature.description || "").toUpperCase()}
                                            </p>
                                        </div>
                                        <div class="mb-4 p-2 w-75 mx-auto" style="background: #000; border: 2px solid #333;">
                                            <p class="text-muted mb-1" style="font-size: 7px;">SPECIAL ABILITY</p>
                                            <p class="mb-0" style="color: var(--terminal-green); font-size: 10px;">
                                                ${(creature.benefit_type || "NONE").replace(/_/g, " ")}
                                            </p>
                                        </div>
                                        <button class="btn-pixel btn-blue w-50 choose-next-btn" data-id="${creature.creature_id}">
                                            CHOOSE
                                        </button>
                                    </div>
                                </div>
                            `;
                            carouselInner.innerHTML += slideHtml;
                        });

                        const starterModalEl = document.getElementById('starterModal');
                        if (starterModalEl) {
                            new bootstrap.Modal(starterModalEl).show();
                        }

                        document.querySelectorAll(".choose-next-btn").forEach(btn => {
                            btn.addEventListener("click", function() {
                                const creatureId = this.getAttribute("data-id");
                                showConfirm("ARE YOU SURE YOU WANT THIS COMPANION?", () => {
                                    confirmNextCompanion(creatureId);
                                });
                            });
                        });
                    }
                }
            }, "GET", null, token);
        });
    }

    // Send chosen next companion to backend
    const confirmNextCompanion = (creatureId) => {
        const data = { creature_id: creatureId };
        const modalError = document.getElementById("modal-error");

        fetchMethod(`${currentUrl}/creature/new`, (status, response) => {
            if (status === 201) {
                // REPLACED ALERT WITH CUSTOM POPUP
                showAlert("NEW COMPANION CHOSEN! GOOD LUCK.", "JOURNEY BEGINS");
                setTimeout(() => window.location.reload(), 1500);
            } else {
                if (modalError) {
                    modalError.innerText = (response.message || "FAILED TO CHOOSE NEW COMPANION").toUpperCase();
                    modalError.classList.remove("d-none");
                }
            }
        }, "POST", data, token);
    };

    // ======================
    // 10) LOAD MORE LOGS
    // ======================
    const loadMoreBtn = document.getElementById("load-more-btn");
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", function() {
            visibleCount += 13; 
            renderLogs();
        });
    }

    // ======================
    // 11) CHANGE PROFILE PIC
    // ======================
    const changePfpBtn = document.getElementById("change-pfp-btn");
    if (changePfpBtn) {
        changePfpBtn.addEventListener("click", function() {
            const pfpModalEl = document.getElementById('pfpModal');
            if (pfpModalEl) {
                new bootstrap.Modal(pfpModalEl).show();
            }
        });
    }

    // Clicking any pfp-option sends selection to backend
    document.querySelectorAll(".pfp-option").forEach(img => {
        img.addEventListener("click", function() {
            const selectedId = this.getAttribute("data-id");
            const pfpError = document.getElementById("pfp-error");
            
            const data = { profile_pic: selectedId };

            fetchMethod(`${currentUrl}/users/me/icon`, (status, response) => {
                if (status === 200) {
                    location.reload();
                } else {
                    if (pfpError) {
                        pfpError.innerText = (response.message || "FAILED TO UPDATE").toUpperCase();
                        pfpError.classList.remove("d-none");
                    }
                }
            }, "PUT", data, token);
        });
    });

    // ======================
    // 12) DELETE ACCOUNT
    // ======================
    const deleteAccountBtn = document.getElementById("delete-account-btn");
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", function() {
            showConfirm("WARNING: DELETE ACCOUNT PERMANENTLY? THIS CANNOT BE UNDONE.", () => {
                
                fetchMethod(`${currentUrl}/users/me`, (status, response) => {
                    if (status === 204 || status === 200) {
                        showAlert("ACCOUNT DELETED. GOODBYE.", "SYSTEM");
                        setTimeout(() => {
                            localStorage.removeItem("token");
                            window.location.href = "index.html";
                        }, 2000);
                    } else {
                        if (warningCard && warningText) {
                            warningCard.classList.remove("d-none");
                            warningText.innerText = response.message || "FAILED TO DELETE ACCOUNT";
                        }
                    }
                }, "DELETE", null, token);
            });
        });
    }

    // ======================
    // 13) INIT PAGE LOAD
    // ======================
    loadUserData();
});