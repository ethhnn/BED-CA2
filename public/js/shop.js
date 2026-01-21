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
                shopGrid.innerHTML = items.map(item => `
                    <div class="col-md-4">
                        <div class="profile-card p-4 text-center">
                            <h4 class="text-white mb-2">${item.name.toUpperCase()}</h4>
                            <p class="small text-muted mb-3">${item.description.toUpperCase()}</p>
                            <p class="pts-glow mb-4">${item.cost_points} PTS</p>
                            <button class="btn-pixel btn-blue w-100 buy-btn" data-id="${item.item_id}">BUY ITEM</button>
                        </div>
                    </div>
                `).join('');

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
                // Refresh wallet and list to show new balance
                loadShopData(); 
            } else {
                // Display exact server error
                alert("TRANSACTION FAILED: " + (response.message || "ERROR").toUpperCase());
            }
        }, "POST", data, token);
    };

    loadShopData();
});