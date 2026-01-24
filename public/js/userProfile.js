// public/js/userProfile.js

document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");

    // 1. Redirect to login if no token is found
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    const warningCard = document.getElementById("warningCard");
    const warningText = document.getElementById("warningText");
    
    // Pagination variables
    let allLogs = []; 
    let visibleCount = 13; 

    // 2. Fetch User Data (Stats, Role & Profile Pic)
    const loadUserData = () => {
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                const user = data.user;
                const displayUser = document.getElementById("display-username");
                const displayPoints = document.getElementById("display-points");
                const editUsernameInput = document.getElementById("edit-username");
                
                // Get the profile image element
                const profilePic = document.getElementById("profile-pic-display");

                if (displayUser) displayUser.innerText = user.username.toUpperCase();
                if (displayPoints) displayPoints.innerText = `${user.points ?? 0} PTS`;
                if (editUsernameInput) editUsernameInput.value = user.username;
                
                // Set the profile picture source (default to 1)
                if (profilePic) {
                    const iconId = user.profile_pic || 1; 
                    profilePic.src = `images/pfp_${iconId}.png`;
                }
                
                loadActiveCreature(user.user_id);
                loadCompletionLogs();
            }
        }, "GET", null, token);
    };

    // 3. Load Active Creature Progress (Updated for Max Stage Logic)
    const loadActiveCreature = (userId) => {
        fetchMethod(`${currentUrl}/creature/${userId}`, (status, creature) => {
            const container = document.getElementById("active-creature-container");
            const evoControls = document.getElementById("evolution-controls"); 
            const nextControls = document.getElementById("next-companion-controls");
            
            if (status === 200 && creature) {
                const imageName = `${creature.name.toLowerCase()}_${creature.stage}`;
                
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

                // SWITCH LOGIC: If Stage < 3, show Evolve. If Stage >= 3, show Next Companion.
                if (creature.stage < 3) {
                    if (evoControls) evoControls.classList.remove("d-none");
                    if (nextControls) nextControls.classList.add("d-none");
                } else {
                    if (evoControls) evoControls.classList.add("d-none");
                    if (nextControls) nextControls.classList.remove("d-none");
                }

            } else {
                if (container) container.innerHTML = `<p class="small text-muted">NO ACTIVE CREATURE FOUND</p>`;
                if (evoControls) evoControls.classList.add("d-none");
                if (nextControls) nextControls.classList.add("d-none");
            }
        }, "GET", null, token);
    };

    // 4. Pagination Rendering Logic
    const renderLogs = () => {
        const tableBody = document.getElementById("completion-log-body");
        const loadMoreBtnContainer = document.getElementById("load-more-container");
        
        if (tableBody) tableBody.innerHTML = ""; 

        const logsToShow = allLogs.slice(0, visibleCount);

        if (tableBody) {
            if (logsToShow.length > 0) {
                tableBody.innerHTML = logsToShow.map(log => {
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

        if (loadMoreBtnContainer) {
            if (visibleCount < allLogs.length) {
                loadMoreBtnContainer.classList.remove("d-none");
            } else {
                loadMoreBtnContainer.classList.add("d-none");
            }
        }
    };

    // 5. Fetch Completion Logs 
    const loadCompletionLogs = () => {
        fetchMethod(`${currentUrl}/users/me/completions`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                allLogs = data; 
                renderLogs();
            }
        }, "GET", null, token);
    };

    // 6. Update Username
    const updateProfileBtn = document.getElementById("update-profile-btn");
    if (updateProfileBtn) {
        updateProfileBtn.addEventListener("click", function() {
            const newUsernameInput = document.getElementById("edit-username");
            const newUsername = newUsernameInput ? newUsernameInput.value.trim() : "";
            
            if (warningCard) warningCard.classList.add("d-none");

            if (!newUsername) {
                if (warningCard && warningText) {
                    warningCard.classList.remove("d-none");
                    warningText.innerText = "ERROR: USERNAME CANNOT BE EMPTY.";
                }
                return;
            }

            fetchMethod(`${currentUrl}/auth/me`, function(s, d) {
                if (s === 200 && d.user) {
                    const updateData = { 
                        username: newUsername, 
                        points: d.user.points 
                    };
                    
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

    // 7. Handle Evolution Trigger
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

    // 8. Update Security Key (Password)
    const updatePasswordBtn = document.getElementById("update-password-btn");
    if (updatePasswordBtn) {
        updatePasswordBtn.addEventListener("click", function() {
            const passwordInput = document.getElementById("edit-password");
            const confirmInput = document.getElementById("confirm-password");
            const password = passwordInput ? passwordInput.value : "";
            const confirmPassword = confirmInput ? confirmInput.value : "";

            if (warningCard) warningCard.classList.add("d-none");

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

            fetchMethod(`${currentUrl}/users/me/password`, function(status, response) {
                if (status === 200) {
                    alert("PASSWORD UPDATED. PLEASE RE-AUTHENTICATE.");
                    localStorage.removeItem("token");
                    window.location.href = "loginUser.html";
                } else {
                    if (warningCard && warningText) {
                        warningCard.classList.remove("d-none");
                        warningText.innerText = response.message || "PASSWORD UPDATE FAILED.";
                    }
                }
            }, "PUT", { password: password }, token);
        });
    }

    // 9. Handle "Choose Next Companion" Logic
    const nextCompanionBtn = document.getElementById("next-companion-btn");
    if (nextCompanionBtn) {
        nextCompanionBtn.addEventListener("click", function() {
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
                            const starterModal = new bootstrap.Modal(starterModalEl);
                            starterModal.show();
                        }

                        document.querySelectorAll(".choose-next-btn").forEach(btn => {
                            btn.addEventListener("click", function() {
                                const creatureId = this.getAttribute("data-id");
                                confirmNextCompanion(creatureId);
                            });
                        });
                    }
                }
            }, "GET", null, token);
        });
    }

    const confirmNextCompanion = (creatureId) => {
        const data = { creature_id: creatureId };
        const modalError = document.getElementById("modal-error");

        fetchMethod(`${currentUrl}/creature/new`, (status, response) => {
            if (status === 201) {
                alert("NEW COMPANION CHOSEN! GOOD LUCK.");
                window.location.reload();
            } else {
                if (modalError) {
                    modalError.innerText = (response.message || "FAILED TO CHOOSE NEW COMPANION").toUpperCase();
                    modalError.classList.remove("d-none");
                }
            }
        }, "POST", data, token);
    };

    // 10. Pagination (Load More)
    const loadMoreBtn = document.getElementById("load-more-btn");
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", function() {
            visibleCount += 13; 
            renderLogs();
        });
    }

    // 11. Handle Profile Picture Selection
    const changePfpBtn = document.getElementById("change-pfp-btn");
    if (changePfpBtn) {
        changePfpBtn.addEventListener("click", function() {
            const pfpModalEl = document.getElementById('pfpModal');
            if (pfpModalEl) {
                const pfpModal = new bootstrap.Modal(pfpModalEl);
                pfpModal.show();
            }
        });
    }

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

    // 12. Handle Delete Account (NEW)
    const deleteAccountBtn = document.getElementById("delete-account-btn");
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", function() {
            // Confirm dialog to prevent accidental deletion
            if (confirm("WARNING: ARE YOU SURE YOU WANT TO DELETE YOUR ACCOUNT PERMANENTLY? THIS ACTION CANNOT BE UNDONE.")) {
                
                // Call the DELETE /users/me endpoint
                fetchMethod(`${currentUrl}/users/me`, (status, response) => {
                    if (status === 204 || status === 200) {
                        alert("ACCOUNT DELETED. GOODBYE.");
                        // Clear session and redirect to home
                        localStorage.removeItem("token");
                        window.location.href = "index.html";
                    } else {
                        // Handle errors
                        if (warningCard && warningText) {
                            warningCard.classList.remove("d-none");
                            warningText.innerText = response.message || "FAILED TO DELETE ACCOUNT";
                        }
                    }
                }, "DELETE", null, token);
            }
        });
    }

    // Initial Load
    loadUserData();
});