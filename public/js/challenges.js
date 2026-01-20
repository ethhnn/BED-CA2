// public/js/challenges.js
document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "loginUser.html"; return; }

    const listContainer = document.getElementById("challenge-list");
    const wallet = document.getElementById("user-wallet");

    // Helper to fetch and update the point display
    const loadUserPoints = () => {
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                wallet.innerText = `${data.user.points ?? 0} PTS`;
            }
        }, "GET", null, token);
    };

    // Helper to load the available challenges from the server
    const loadChallenges = () => {
        fetchMethod(`${currentUrl}/challenges`, (status, data) => {
            if (status === 200) {
                // Using col-lg-4 creates a 3-column layout on large screens
                listContainer.innerHTML = data.map(challenge => `
                    <div class="col-md-6 col-lg-4">
                        <div class="profile-card h-100 p-4 d-flex flex-column">
                            <div class="mb-auto">
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <h4 class="text-cyber mb-0" style="font-size: 14px;">${challenge.description.toUpperCase()}</h4>
                                    <span class="text-muted" style="font-size: 8px;">BY: ${challenge.creator_name.toUpperCase()}</span>
                                </div>
                                <p class="pts-glow mb-4">${challenge.points} PTS</p>
                            </div>
                            
                            <div class="mb-3">
                                <label class="small text-muted mb-1" style="font-size: 8px;">COMPLETION DETAILS</label>
                                <input type="text" id="details-${challenge.challenge_id}" 
                                    class="form-control bg-dark text-white border-secondary pixel-input" 
                                    placeholder="HOW DID YOU DO IT?">
                            </div>

                            <button class="btn-pixel btn-blue w-100 mt-auto" onclick="completeChallenge(${challenge.challenge_id})">
                                COMPLETE CHALLENGE
                            </button>
                        </div>
                    </div>
                `).join('');
            }
        });
    };

    // Global function for the "Complete Challenge" buttons
    window.completeChallenge = (id) => {
        const detailsInput = document.getElementById(`details-${id}`);
        const details = detailsInput.value.trim() || "COMPLETED VIA TERMINAL";

        fetchMethod(`${currentUrl}/challenges/${id}`, (status, response) => {
            if (status === 201) {
                alert(`CHALLENGE LOGGED: ${details.toUpperCase()}`);
                // Instead of location.reload(), just refresh the UI data
                loadUserPoints();
                loadChallenges(); 
            } else {
                alert("ERROR: " + (response.message || "COULD NOT LOG COMPLETION").toUpperCase());
            }
        }, "POST", { details }, token);
    };

    // Initial Load
    loadUserPoints();
    loadChallenges();
});