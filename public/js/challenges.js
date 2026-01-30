//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Challenge Dashboard Script
 * --------------------------
 * Handles the user challenge interface:
 * - authentication guard
 * - loading available challenges
 * - completing challenges
 * - viewing completion logs
 * - updating user points display
 *
 * Requires a valid JWT token.
 */

// Block access if user is not authenticated
document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "loginUser.html"; return; }

    // Cache commonly used DOM elements
    const listContainer = document.getElementById("challenge-list");
    const wallet = document.getElementById("user-wallet");

    // ==========================
    // CUSTOM ALERT MODAL SYSTEM
    // ==========================
    // Injects a reusable Bootstrap alert modal into the page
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

    // Display alert message using custom modal
    const showAlert = (msg, title = "SYSTEM MESSAGE") => {
        document.getElementById('localAlertTitle').innerText = title.toUpperCase();
        document.getElementById('localAlertBody').innerText = msg.toUpperCase();
        new bootstrap.Modal(document.getElementById('localAlertModal')).show();
    };

    // Fetch current user info and update points display
    const loadUserPoints = () => {
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                wallet.innerText = `${data.user.points ?? 0} PTS`;
            }
        }, "GET", null, token);
    };

    // Fetch and render all available challenges
    const loadChallenges = () => {
        fetchMethod(`${currentUrl}/challenges`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                listContainer.innerHTML = data.map(challenge => {
                    // Fallback to default profile icon if creator has none
                    const iconId = challenge.profile_pic || 1; 
                    
                    return `
                    <div class="col-md-6 col-lg-4">
                        <div class="profile-card h-100 p-4 d-flex flex-column shadow-sm">
                            
                            <div class="d-flex align-items-center mb-4">
                                <img src="images/pfp_${iconId}.png" 
                                     alt="Creator" 
                                     class="rounded-circle border border-2 border-secondary me-3" 
                                     style="width: 50px; height: 50px; object-fit: cover; background: #000;">
                                
                                <div>
                                    <h5 class="text-cyber mb-1" style="font-size: 16px;">
                                        ${challenge.description.toUpperCase()}
                                    </h5>
                                    <span class="text-muted small" style="font-size: 10px; letter-spacing: 1px;">
                                        CREATED BY: ${(challenge.creator_name || "SYSTEM").toUpperCase()}
                                    </span>
                                </div>
                                
                                <div class="ms-auto text-end">
                                    <span class="badge bg-dark border border-secondary text-info pts-glow" style="font-size: 12px;">
                                        ${challenge.points} PTS
                                    </span>
                                </div>
                            </div>

                            <div class="mb-4">
                                <label class="text-secondary small mb-2" style="font-size: 10px; letter-spacing: 1px;">
                                    MISSION REPORT
                                </label>
                                <input type="text" id="details-${challenge.challenge_id}" 
                                    class="form-control bg-dark text-white border-secondary pixel-input py-2" 
                                    placeholder="ENTER COMPLETION DETAILS..."
                                    style="font-size: 12px;">
                            </div>
                            
                            <div class="mt-auto d-flex gap-3">
                                <button class="btn-pixel btn-blue w-100 py-2 complete-btn" data-id="${challenge.challenge_id}">
                                    COMPLETE
                                </button>
                                <button class="btn-pixel btn-outline-info w-50 py-2 view-attempts-btn" data-id="${challenge.challenge_id}" style="font-size: 10px;">
                                    LOGS
                                </button>
                            </div>

                        </div>
                    </div>
                `}).join('');

                // Attach completion handlers
                document.querySelectorAll('.complete-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        handleChallengeCompletion(e.target.getAttribute('data-id'));
                    });
                });

                // Attach log viewing handlers
                document.querySelectorAll('.view-attempts-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        viewAttempts(e.target.getAttribute('data-id'));
                    });
                });
            }
        }, "GET", null, token);
    };

    // Submit challenge completion and refresh UI
    const handleChallengeCompletion = (id) => {
        const detailsInput = document.getElementById(`details-${id}`);
        const details = detailsInput.value.trim() || "COMPLETED VIA TERMINAL";

        fetchMethod(`${currentUrl}/challenges/${id}`, (status, response) => {
            if (status === 201) {
                //CUSTOM POPUP
                showAlert(`CHALLENGE LOGGED: ${details}`, "MISSION SUCCESS");
                loadUserPoints();
                loadChallenges(); 
            } else {
                //CUSTOM POPUP
                showAlert("ERROR: " + (response.message || "COULD NOT LOG COMPLETION"), "MISSION FAILED");
            }
        }, "POST", { details }, token);
    };

    // Fetch and display completion history for a challenge
    const viewAttempts = (id) => {
        const modalBody = document.getElementById("attempts-list-body");
        modalBody.innerHTML = '<p class="text-muted text-center mt-3">LOADING DATA...</p>';
        
        const attemptsModal = new bootstrap.Modal(document.getElementById('attemptsModal'));
        attemptsModal.show();

        fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                if (data.length === 0) {
                    modalBody.innerHTML = '<p class="text-muted text-center mt-3">NO LOGS FOUND.</p>';
                } else {
                    modalBody.innerHTML = `
                        <div class="list-group list-group-flush" style="max-height: 300px; overflow-y: auto;">
                            ${data.map(item => `
                                <div class="list-group-item bg-black border-bottom border-secondary text-white px-3 py-3">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <span class="text-white small fw-bold">USER: ${(item.username || "UNKNOWN").toUpperCase()}</span>
                                    </div>
                                    <p class="text-info small mb-0 fst-italic">"${item.details}"</p>
                                </div>
                            `).join('')}
                        </div>
                    `;
                }
            } else if (status === 404) {
                modalBody.innerHTML = '<p class="text-muted text-center mt-3">NO LOGS RECORDED YET.</p>';
            } else {
                modalBody.innerHTML = '<p class="text-danger text-center mt-3">ERROR LOADING LOGS.</p>';
            }
        }, "GET", null, token);
    };

    // Initial page load
    loadUserPoints();
    loadChallenges();
});