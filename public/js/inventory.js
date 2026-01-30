//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Inventory Page Script
 * ---------------------
 * Handles user inventory functionality:
 * - authentication guard
 * - loading and displaying owned items
 * - opening the "use item" modal
 * - selecting quantity to use
 * - applying item effects to the active creature
 *
 * Uses Bootstrap modals and custom alerts for feedback.
 */

document.addEventListener("DOMContentLoaded", function () {
    // Runs after the HTML is fully loaded (safe to access DOM elements)
    const token = localStorage.getItem("token");// JWT token for protected API calls
    const grid = document.getElementById("inventory-grid");// Container where inventory cards are rendered
    let currentUserId = null; // Stores logged-in user's ID (fetched from /auth/me)
    let selectedItemId = null;// Stores which item the user clicked "USE ITEM" on
    let maxQuantity = 1; // Stores how many of that item the user owns (for validation)

    // Use Item Modal Elements (Bootstrap modal + fields that are updated dynamically)
    const useItemModalEl = document.getElementById('useItemModal');
    const useItemModal = new bootstrap.Modal(useItemModalEl);
    const modalItemImg = document.getElementById('modal-item-img');
    const modalItemName = document.getElementById('modal-item-name');
    const modalCreatureDisplay = document.getElementById('modal-creature-display');
    const confirmBtn = document.getElementById('confirm-use-btn');
    const quantityInput = document.getElementById('use-quantity-input'); // Quantity input inside the modal

    // 1) Auth guard: block page access if user is not logged in
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    // =========================================================
    // CUSTOM POPUP LOGIC (Self-Contained Bootstrap Alert Modal)
    // =========================================================

    // Injects a reusable alert modal into the page (only once)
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

    // Shows a popup alert with a custom title + message
    const showAlert = (msg, title = "SYSTEM MESSAGE") => {
        document.getElementById('localAlertTitle').innerText = title.toUpperCase();
        document.getElementById('localAlertBody').innerText = msg.toUpperCase();
        new bootstrap.Modal(document.getElementById('localAlertModal')).show();
    };

    // =========================================================
    // MAIN FLOW: get current user -> load inventory -> render UI
    // =========================================================

    // Fetch current user using token, then load inventory for that user
    fetchMethod(`${currentUrl}/auth/me`, (status, userData) => {
        if (status === 200 && userData.user) {
            currentUserId = userData.user.user_id; // Save user_id for later calls
            loadInventory(); // Load inventory once user is confirmed
        } else {
            grid.innerHTML = `<p class="text-danger text-center">ERROR LOADING PROFILE</p>`;
        }
    }, "GET", null, token);

    // 2) Loads user's inventory from the /users/me/inventory endpoint
    const loadInventory = () => {
        fetchMethod(`${currentUrl}/users/me/inventory`, (status, items) => {
            if (status === 200) {
                renderInventory(items); // Render item cards
            } else if (status === 404) {
                // Empty inventory state + link to shop
                grid.innerHTML = `
                    <div class="col-12 text-center">
                        <p class="text-muted mb-4">YOUR INVENTORY IS EMPTY.</p>
                        <a href="shop.html" class="btn-pixel btn-blue">GO TO SHOP</a>
                    </div>`;
            } else {
                grid.innerHTML = `<p class="text-danger text-center">ERROR LOADING INVENTORY</p>`;
            }
        }, "GET", null, token);
    };

    // 3) Renders inventory items into grid as clickable cards
    const renderInventory = (items) => {
        grid.innerHTML = "";
        
        items.forEach(item => {
            // Convert item name to image filename format (e.g. "Deluxe Meal" -> "deluxemeal.png")
            const imgName = item.name.toLowerCase().replace(/\s+/g, "");

            const html = `
                <div class="col-md-4 col-lg-3">
                    <div class="profile-card p-3 text-center h-100 d-flex flex-column justify-content-between">
                        
                        <div class="mb-3 d-flex justify-content-center align-items-center" style="height: 80px;">
                            <img src="images/${imgName}.png" 
                                 alt="${item.name}" 
                                 class="pixelated-img"
                                 style="max-height: 100%; width: auto; filter: drop-shadow(0 0 5px #000);"
                                 onerror="this.src='images/logo.png'">
                        </div>

                        <div>
                            <h5 class="text-white mb-1">${item.name.toUpperCase()}</h5>
                            <p class="text-muted small mb-3" style="font-size: 8px;">QUANTITY: <span class="text-cyber fs-6">${item.quantity}</span></p>
                        </div>

                        <button class="btn-pixel btn-blue w-100 use-btn" 
                                data-id="${item.item_id}" 
                                data-name="${item.name}" 
                                data-quantity="${item.quantity}" 
                                data-img="images/${imgName}.png">
                            USE ITEM
                        </button>
                    </div>
                </div>
            `;
            grid.innerHTML += html;
        });

        // Attach click handlers to each "USE ITEM" button to open the modal
        document.querySelectorAll(".use-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                selectedItemId = this.getAttribute("data-id"); // Save selected item ID
                const name = this.getAttribute("data-name");
                const img = this.getAttribute("data-img");
                maxQuantity = parseInt(this.getAttribute("data-quantity")); // Save max quantity owned
                
                openUseModal(name, img); // Open modal and show active creature
            });
        });
    };

    // 4) Opens the "Use Item" modal and fetches the user's active creature for display
    const openUseModal = (itemName, itemImg) => {
        // Populate item info in the modal
        modalItemName.innerText = itemName.toUpperCase();
        modalItemImg.src = itemImg;
        
        // Reset quantity input and enforce max allowed
        quantityInput.value = 1;
        quantityInput.max = maxQuantity; // Prevent selecting more than owned

        // Temporary UI while fetching creature
        modalCreatureDisplay.innerHTML = `<p class="text-muted small mb-0">FINDING ACTIVE COMPANION...</p>`;
        
        // Show the modal immediately for better UX
        useItemModal.show();

        // Fetch user's active creature so we can show its name/stage/satisfaction
        fetchMethod(`${currentUrl}/creature/${currentUserId}`, (status, creature) => {
            if (status === 200) {
                const creatureImg = `images/${creature.name.toLowerCase()}_${creature.stage}.png`;
                
                modalCreatureDisplay.innerHTML = `
                    <img src="${creatureImg}" class="pixelated-img" style="height: 50px; width: auto;">
                    <div class="text-start">
                        <p class="text-white mb-0 fw-bold" style="line-height: 1;">${creature.name.toUpperCase()}</p>
                        <p class="text-success small mb-0" style="font-size: 9px;">SATISFACTION: ${creature.daily_satisfaction}%</p>
                    </div>
                `;
            } else {
                // If user has no active creature (or server error), show warning text
                modalCreatureDisplay.innerHTML = `<p class="text-danger small mb-0">NO ACTIVE COMPANION FOUND!</p>`;
            }
        }, "GET", null, token);
    };

    // 5) Sends the "use item" request to backend when user confirms
    confirmBtn.addEventListener("click", () => {
        if (!selectedItemId) return;

        // Read and validate quantity input
        let qtyToUse = parseInt(quantityInput.value);

        // Validation
        if (isNaN(qtyToUse) || qtyToUse < 1) {
            
            showAlert("PLEASE ENTER A VALID QUANTITY.", "INPUT ERROR");
            return;
        }
        if (qtyToUse > maxQuantity) {
            
            showAlert(`YOU ONLY HAVE ${maxQuantity} OF THIS ITEM!`, "INVENTORY ERROR");
            return;
        }

        // Build request payload for backend
        const data = { 
            item_id: selectedItemId,
            quantity: qtyToUse // Send selected quantity
        };

        // Call backend endpoint to consume item(s) and increase creature satisfaction
        fetchMethod(`${currentUrl}/creature/useitem`, (status, response) => {
            if (status === 200) {
                // Compute total satisfaction gained based on backend response
                const totalGain = response.used_quantity * response.satisfaction_gain_each;
                
                showAlert(`SUCCESS! USED ${response.used_quantity} ITEM(S).\nSATISFACTION INCREASED BY +${totalGain}`, "ITEM CONSUMED");
                
                useItemModal.hide();// Close modal
                loadInventory(); // Refresh inventory UI after consumption
            } else {
                // REPLACED ALERT
                showAlert("ERROR: " + (response.message || "COULD NOT USE ITEM"), "ERROR");
            }
        }, "PUT", data, token);
    });
});