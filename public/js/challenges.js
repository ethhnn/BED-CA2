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

    // Helper to load available challenges and attach listeners to bypass CSP
    const loadChallenges = () => {
        fetchMethod(`${currentUrl}/challenges`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                listContainer.innerHTML = data.map(challenge => `
                    <div class="col-md-6 col-lg-4">
                        <div class="profile-card h-100 p-4 d-flex flex-column">
                            <div class="mb-auto">
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <h4 class="text-cyber mb-0">${challenge.description.toUpperCase()}</h4>
                                    <span class="text-muted" style="font-size: 8px;">BY: ${(challenge.creator_name || "SYSTEM").toUpperCase()}</span>
                                </div>
                                <p class="pts-glow mb-4">${challenge.points} PTS</p>
                            </div>
                            <div class="mb-3">
                                <label class="small text-muted mb-1" style="font-size: 8px;">COMPLETION DETAILS</label>
                                <input type="text" id="details-${challenge.challenge_id}" 
                                    class="form-control bg-dark text-white border-secondary pixel-input" 
                                    placeholder="HOW DID YOU DO IT?">
                            </div>
                            <button class="btn-pixel btn-blue w-100 mt-auto complete-btn" data-id="${challenge.challenge_id}">
                                COMPLETE CHALLENGE
                            </button>
                        </div>
                    </div>
                `).join('');

                // NEW: Attach event listeners via JS to bypass CSP
                document.querySelectorAll('.complete-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = e.target.getAttribute('data-id');
                        handleChallengeCompletion(id);
                    });
                });
            }
        }, "GET", null, token);
    };

    // Corrected function for completion logic
    const handleChallengeCompletion = (id) => {
        const detailsInput = document.getElementById(`details-${id}`);
        const details = detailsInput.value.trim() || "COMPLETED VIA TERMINAL";

        fetchMethod(`${currentUrl}/challenges/${id}`, (status, response) => {
            if (status === 201) {
                alert(`CHALLENGE LOGGED: ${details.toUpperCase()}`);
                // Refresh data without full page reload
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