document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    const warningCard = document.getElementById("warningCard");
    const warningText = document.getElementById("warningText");

    // 1. Fetch User Data (Stats & Role)
    const loadUserData = () => {
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                const user = data.user;
                document.getElementById("display-username").innerText = user.username.toUpperCase();
                
                // Using nullish coalescing to prevent "null PTS" display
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
            if (status === 200 && creature) {
                // Combine name and stage for the filename (e.g., sproutling_1.png)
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
            } else {
                container.innerHTML = `<p class="small text-muted">NO ACTIVE CREATURE FOUND</p>`;
            }
        }, "GET", null, token);
    };

    // 3. Load Completion Logs
    const loadCompletionLogs = () => {
        fetchMethod(`${currentUrl}/users/me/completions`, (status, data) => {
            const tableBody = document.getElementById("completion-log-body");
            if (status === 200 && Array.isArray(data)) {
                tableBody.innerHTML = data.map(log => `
                    <tr class="leaderboard-row align-middle">
                        <td class="small text-white">${log.description.toUpperCase()}</td> <td class="pts-glow">${log.points} PTS</td>
                        <td class="text-end text-light small">${new Date(log.completed_at).toLocaleDateString()}</td>
                    </tr>
                `).join('');
            } else {
                tableBody.innerHTML = `<tr><td colspan="3" class="text-center text-muted py-5">NO RECENT ACTIVITY</td></tr>`;
            }
        }, "GET", null, token);
    };

    // 4. Update Username Logic with 8-bit Warning Card
    document.getElementById("update-profile-btn").addEventListener("click", () => {
        const newUsername = document.getElementById("edit-username").value.trim();
        
        if (warningCard) warningCard.classList.add("d-none");

        if (!newUsername) {
            if (warningCard) {
                warningCard.classList.remove("d-none");
                warningText.innerText = "ERROR: USERNAME CANNOT BE EMPTY.";
            }
            return;
        }

        fetchMethod(`${currentUrl}/auth/me`, (s, d) => {
            if (s === 200 && d.user) {
                const updateData = { 
                    username: newUsername, 
                    points: d.user.points 
                };
                
                fetchMethod(`${currentUrl}/users/me`, (status, response) => {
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

    loadUserData();
});