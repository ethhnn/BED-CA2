document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");

    // Redirect to login if no token is found
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    const warningCard = document.getElementById("warningCard");
    const warningText = document.getElementById("warningText");
    
    // Pagination variables
    let allLogs = []; 
    let visibleCount = 13; 

    // 1. Fetch User Data (Stats & Role)
    const loadUserData = () => {
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                const user = data.user;
                document.getElementById("display-username").innerText = user.username.toUpperCase();
                
                // Prevent "null PTS" display
                document.getElementById("display-points").innerText = `${user.points ?? 0} PTS`;
                document.getElementById("edit-username").value = user.username;
                
                loadActiveCreature(user.user_id);
                loadCompletionLogs();
            }
        }, "GET", null, token);
    };

    // 2. Load Active Creature Progress
   const loadActiveCreature = (userId) => {
        fetchMethod(`${currentUrl}/creature/${userId}`, (status, creature) => {
            const container = document.getElementById("active-creature-container");
            const evoControls = document.getElementById("evolution-controls");
            
            if (status === 200 && creature) {
                const imageName = `${creature.name.toLowerCase()}_${creature.stage}`;
                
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

                if (creature.stage < 3) {
                    evoControls.classList.remove("d-none");
                } else {
                    evoControls.classList.add("d-none");
                }
            } else {
                container.innerHTML = `<p class="small text-muted">NO ACTIVE CREATURE FOUND</p>`;
                evoControls.classList.add("d-none");
            }
        }, "GET", null, token);
    };

    // 3. Pagination Rendering Logic
    const renderLogs = () => {
        const tableBody = document.getElementById("completion-log-body");
        const loadMoreBtnContainer = document.getElementById("load-more-container");
        
        const logsToShow = allLogs.slice(0, visibleCount);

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

    // 4. Update Username Logic
    document.getElementById("update-profile-btn").addEventListener("click", function() {
        const newUsername = document.getElementById("edit-username").value.trim();
        
        if (warningCard) warningCard.classList.add("d-none");

        if (!newUsername) {
            if (warningCard) {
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
                        warningCard.classList.add("d-none");
                        location.reload(); 
                    } else {
                        warningCard.classList.remove("d-none");
                        warningText.innerText = response.message || "UPDATE FAILED";
                    }
                }, "PUT", updateData, token);
            }
        }, "GET", null, token);
    });

    // 5. Handle Evolution Trigger
    document.getElementById("evolve-btn").addEventListener("click", function() {
        const errorText = document.getElementById("evo-error");
        errorText.classList.add("d-none");

        fetchMethod(`${currentUrl}/creature/evolve`, function(status, response) {
            if (status === 200) {
                location.reload(); 
            } else {
                errorText.innerText = (response.message || "EVOLUTION FAILED").toUpperCase();
                errorText.classList.remove("d-none");
            }
        }, "PUT", null, token);
    });

    // 6. NEW: Update Security Key (Password) Logic
    const updatePasswordBtn = document.getElementById("update-password-btn");
    if (updatePasswordBtn) {
        updatePasswordBtn.addEventListener("click", function() {
            const password = document.getElementById("edit-password").value;
            const confirmPassword = document.getElementById("confirm-password").value;

            if (warningCard) warningCard.classList.add("d-none");

            // Logic matching registerUser.js
            if (!password || !confirmPassword) {
                warningCard.classList.remove("d-none");
                warningText.innerText = "DATA MISSING: FILL ALL TERMINAL FIELDS.";
                return;
            }

            if (password !== confirmPassword) {
                warningCard.classList.remove("d-none");
                warningText.innerText = "PASSWORDS DO NOT MATCH!";
                return;
            }

            if (password.length < 8) {
                warningCard.classList.remove("d-none");
                warningText.innerText = "SECURITY ERROR: PASSWORD TOO SHORT (MIN 8).";
                return;
            }

            const data = { password: password };

            // PUT request to the password update endpoint
            fetchMethod(`${currentUrl}/users/me/password`, function(status, response) {
                if (status === 200) {
                    // Security practice: Logout after password change
                    alert("PASSWORD UPDATED. PLEASE RE-AUTHENTICATE.");
                    localStorage.removeItem("token");
                    window.location.href = "loginUser.html";
                } else {
                    warningCard.classList.remove("d-none");
                    warningText.innerText = response.message || "PASSWORD UPDATE FAILED.";
                }
            }, "PUT", data, token);
        });
    }

    // 7. Handle Load More Button Click
    const loadMoreBtn = document.getElementById("load-more-btn");
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", function() {
            visibleCount += 13; 
            renderLogs();
        });
    }

    loadUserData();
});