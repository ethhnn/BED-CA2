// public/js/inventory.js

document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    const grid = document.getElementById("inventory-grid");
    let currentUserId = null;
    let selectedItemId = null;
    let maxQuantity = 1; // Tracks how many the user actually owns

    // Use Item Modal Elements
    const useItemModalEl = document.getElementById('useItemModal');
    const useItemModal = new bootstrap.Modal(useItemModalEl);
    const modalItemImg = document.getElementById('modal-item-img');
    const modalItemName = document.getElementById('modal-item-name');
    const modalCreatureDisplay = document.getElementById('modal-creature-display');
    const confirmBtn = document.getElementById('confirm-use-btn');
    const quantityInput = document.getElementById('use-quantity-input'); // Select new input

    // 1. Auth Check & Get User ID
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    fetchMethod(`${currentUrl}/auth/me`, (status, userData) => {
        if (status === 200 && userData.user) {
            currentUserId = userData.user.user_id;
            loadInventory();
        } else {
            grid.innerHTML = `<p class="text-danger text-center">ERROR LOADING PROFILE</p>`;
        }
    }, "GET", null, token);

    // 2. Load Inventory
    const loadInventory = () => {
        fetchMethod(`${currentUrl}/users/me/inventory`, (status, items) => {
            if (status === 200) {
                renderInventory(items);
            } else if (status === 404) {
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

    // 3. Render Items
    const renderInventory = (items) => {
        grid.innerHTML = "";
        
        items.forEach(item => {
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

        // Attach Click Events
        document.querySelectorAll(".use-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                selectedItemId = this.getAttribute("data-id");
                const name = this.getAttribute("data-name");
                const img = this.getAttribute("data-img");
                maxQuantity = parseInt(this.getAttribute("data-quantity")); // Store max owned
                
                openUseModal(name, img);
            });
        });
    };

    // 4. Open Modal & Fetch Active Creature
    const openUseModal = (itemName, itemImg) => {
        modalItemName.innerText = itemName.toUpperCase();
        modalItemImg.src = itemImg;
        
        // Reset Quantity Input
        quantityInput.value = 1;
        quantityInput.max = maxQuantity; // Prevent selecting more than owned

        modalCreatureDisplay.innerHTML = `<p class="text-muted small mb-0">FINDING ACTIVE COMPANION...</p>`;
        
        useItemModal.show();

        // Fetch Active Creature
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
                modalCreatureDisplay.innerHTML = `<p class="text-danger small mb-0">NO ACTIVE COMPANION FOUND!</p>`;
            }
        }, "GET", null, token);
    };

    // 5. Confirm Use Item
    confirmBtn.addEventListener("click", () => {
        if (!selectedItemId) return;

        // Get value from input
        let qtyToUse = parseInt(quantityInput.value);

        // Validation
        if (isNaN(qtyToUse) || qtyToUse < 1) {
            alert("Please enter a valid quantity.");
            return;
        }
        if (qtyToUse > maxQuantity) {
            alert(`You only have ${maxQuantity} of this item!`);
            return;
        }

        const data = { 
            item_id: selectedItemId,
            quantity: qtyToUse // Send selected quantity
        };

        fetchMethod(`${currentUrl}/creature/useitem`, (status, response) => {
            if (status === 200) {
                // Calculate total gain based on response
                const totalGain = response.used_quantity * response.satisfaction_gain_each;
                alert(`SUCCESS! USED ${response.used_quantity} ITEM(S).\nSATISFACTION INCREASED BY +${totalGain}`);
                
                useItemModal.hide();
                loadInventory(); 
            } else {
                alert("ERROR: " + (response.message || "COULD NOT USE ITEM"));
            }
        }, "PUT", data, token);
    });
});