//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Shop Page Script
 * ----------------
 * Handles in-game shop functionality:
 * - authentication guard
 * - loading available shop items
 * - displaying user wallet (points)
 * - purchasing items with quantity selection
 * - showing transaction feedback via custom popups
 */

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. AUTH CHECK & DOM REFERENCES
    // ==========================================
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "loginUser.html"; return; }

    const shopGrid = document.getElementById("shop-grid");
    const wallet = document.getElementById("user-wallet");

    // ==========================================
    // 2. CUSTOM ALERT MODAL (SELF-CONTAINED)
    // ==========================================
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

    // Helper to show alert popup
    const showAlert = (msg, title = "SYSTEM MESSAGE") => {
        document.getElementById('localAlertTitle').innerText = title.toUpperCase();
        document.getElementById('localAlertBody').innerText = msg.toUpperCase();
        new bootstrap.Modal(document.getElementById('localAlertModal')).show();
    };

    // ==========================================
    // 3. LOAD SHOP ITEMS + USER WALLET
    // ==========================================
    const loadShopData = () => {
        // Fetch shop items
        fetchMethod(`${currentUrl}/shop/items`, (status, items) => {
            if (status === 200 && Array.isArray(items)) {
                shopGrid.innerHTML = items.map(item => {
                    const imgName = item.name.toLowerCase().replace(/\s+/g, "");
                    
                    return `
                    <div class="col-md-4">
                        <div class="profile-card p-4 text-center h-100 d-flex flex-column justify-content-between">
                            
                            <div>
                                <div class="mb-3 d-flex justify-content-center align-items-center" style="height: 100px;">
                                    <img src="images/${imgName}.png" 
                                         alt="${item.name}" 
                                         class="pixelated-img"
                                         style="max-height: 100%; width: auto; filter: drop-shadow(0 0 5px #000);"
                                         onerror="this.src='images/logo.png'">
                                </div>

                                <h4 class="text-white mb-2">${item.name.toUpperCase()}</h4>
                                <p class="small text-muted mb-3">${item.description.toUpperCase()}</p>
                                <p class="pts-glow mb-4">${item.cost_points} PTS EACH</p>
                            </div>

                            <div class="mt-auto">
                                <div class="input-group input-group-sm mb-3 mx-auto" style="max-width: 150px;">
                                    <span class="input-group-text bg-dark text-secondary border-secondary">QTY</span>
                                    <input type="number" 
                                           id="qty-${item.item_id}" 
                                           class="form-control bg-dark text-white text-center border-secondary" 
                                           value="1" 
                                           min="1">
                                </div>

                                <button class="btn-pixel btn-blue w-100 buy-btn" data-id="${item.item_id}">
                                    BUY NOW
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                }).join('');

                // Attach buy button handlers
                document.querySelectorAll('.buy-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = e.target.getAttribute('data-id');
                        
                        // Grab the specific quantity input for this item
                        const qtyInput = document.getElementById(`qty-${id}`);
                        const quantity = qtyInput ? parseInt(qtyInput.value) : 1;

                        handleBuyItem(id, quantity);
                    });
                });
            }
        });

        // Fetch and display user points
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                wallet.innerText = `${data.user.points ?? 0} PTS`;
            }
        }, "GET", null, token);
    };

    // ==========================================
    // 4. PURCHASE HANDLER
    // ==========================================
    const handleBuyItem = (id, quantity) => {
        // Front-end quantity validation
        if (!quantity || quantity < 1) {
            showAlert("PLEASE ENTER A VALID QUANTITY (MIN 1).", "INPUT ERROR");
            return;
        }

        // Construct payload compatible with shopController.js checkSufficientPoints
        const data = { 
            item_id: id, 
            quantity: quantity 
        };

        fetchMethod(`${currentUrl}/shop/buy`, (status, response) => {
            if (status === 200) {
                const totalSpent = response.spent_points || "UNKNOWN";
                showAlert(`PURCHASE SUCCESSFUL! BOUGHT ${quantity} ITEM(S) FOR ${totalSpent} PTS.`, "TRANSACTION COMPLETE");
                loadShopData(); // Refresh wallet + shop
            } else {
                showAlert("TRANSACTION FAILED: " + (response.message || "ERROR").toUpperCase(), "INSUFFICIENT FUNDS");
            }
        }, "POST", data, token);
    };
    // Initial load
    loadShopData();
});