document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "loginUser.html"; return; }

    const shopGrid = document.getElementById("shop-grid");
    const wallet = document.getElementById("user-wallet");

    const loadShopData = () => {
        // Fetch items
        fetchMethod(`${currentUrl}/shop/items`, (status, items) => {
            if (status === 200) {
                shopGrid.innerHTML = items.map(item => `
                    <div class="col-md-4">
                        <div class="profile-card p-4 text-center">
                            <h4 class="text-white mb-2">${item.name.toUpperCase()}</h4>
                            <p class="small text-muted mb-3">${item.description.toUpperCase()}</p>
                            <p class="pts-glow mb-4">${item.cost_points} PTS</p>
                            <button class="btn-pixel btn-blue w-100" onclick="buyItem(${item.item_id})">BUY ITEM</button>
                        </div>
                    </div>
                `).join('');
            }
        });

        // Fetch user points for the wallet display
        fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
            if (status === 200) wallet.innerText = `${data.user.points} PTS`;
        }, "GET", null, token);
    };

    window.buyItem = (id) => {
        const token = localStorage.getItem("token"); // Retrieve token for authorization
        const data = { 
            item_id: id, 
            quantity: 1 
        };

        fetchMethod(`${currentUrl}/shop/buy`, (status, response) => {
            if (status === 200) {
                alert("PURCHASE SUCCESSFUL!");
                // Refresh wallet and list to show new balance/quantities
                loadShopData(); 
            } else {
                // Display exact server error (e.g., "Insufficient points")
                alert("TRANSACTION FAILED: " + (response.message || "ERROR").toUpperCase());
            }
        }, "POST", data, token);
    };

    loadShopData();
});