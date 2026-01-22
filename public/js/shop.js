// public/js/shop.js
document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "loginUser.html"; return; }

    const shopGrid = document.getElementById("shop-grid");
    const wallet = document.getElementById("user-wallet");

    const loadShopData = () => {
        // Fetch items
        fetchMethod(`${currentUrl}/shop/items`, (status, items) => {
            if (status === 200 && Array.isArray(items)) {
                shopGrid.innerHTML = items.map(item => {
                    // Generate filename: "Deluxe Meal" -> "deluxemeal.png"
                    const imgName = item.name.toLowerCase().replace(/\s+/g, "");
                    
                    return `
                    <div class="col-md-4">
                        <div class="profile-card p-4 text-center">
                            
                            <div class="mb-3 d-flex justify-content-center align-items-center" style="height: 100px;">
                                <img src="images/${imgName}.png" 
                                     alt="${item.name}" 
                                     class="pixelated-img"
                                     style="max-height: 100%; width: auto; filter: drop-shadow(0 0 5px #000);"
                                     onerror="this.src='images/logo.png'">
                            </div>

                            <h4 class="text-white mb-2">${item.name.toUpperCase()}</h4>
                            <p class="small text-muted mb-3">${item.description.toUpperCase()}</p>
                            <p class="pts-glow mb-4">${item.cost_points} PTS</p>
                            <button class="btn-pixel btn-blue w-100 buy-btn" data-id="${item.item_id}">BUY ITEM</button>
                        </div>
                    </div>
                `;
                }).join('');

                // Attach event listeners via JS to bypass CSP
                document.querySelectorAll('.buy-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const id = e.target.getAttribute('data-id');
                        handleBuyItem(id);
                    });
                });
            }
        });

        // Fetch user points for the wallet display
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200 && data.user) {
                wallet.innerText = `${data.user.points ?? 0} PTS`;
            }
        }, "GET", null, token);
    };

    // Logic for processing the purchase
    const handleBuyItem = (id) => {
        const data = { 
            item_id: id, 
            quantity: 1 
        };

        fetchMethod(`${currentUrl}/shop/buy`, (status, response) => {
            if (status === 200) {
                alert("PURCHASE SUCCESSFUL!");
                loadShopData(); 
            } else {
                alert("TRANSACTION FAILED: " + (response.message || "ERROR").toUpperCase());
            }
        }, "POST", data, token);
    };

    loadShopData();
});