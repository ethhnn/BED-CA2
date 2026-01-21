// public/js/userNavbarToggle.js

document.addEventListener("DOMContentLoaded", function () {
  const loginButton = document.getElementById("loginButton");
  const registerButton = document.getElementById("registerButton");
  const profileButton = document.getElementById("profileButton");
  const logoutButton = document.getElementById("logoutButton");
  const devToolButton = document.getElementById("devToolButton"); 
  const inventoryButton = document.getElementById("inventoryButton"); // NEW: Select Inventory Button

  const token = localStorage.getItem("token");

  // 1. Initial UI State Setup
  if (token) {
    if (loginButton) loginButton.classList.add("d-none");
    if (registerButton) registerButton.classList.add("d-none");
    if (profileButton) profileButton.classList.remove("d-none");
    if (logoutButton) logoutButton.classList.remove("d-none");

    // NEW: Show Inventory button ONLY if not currently on the inventory page
    const isInventoryPage = window.location.pathname.includes("inventory.html");
    if (inventoryButton && !isInventoryPage) {
        inventoryButton.classList.remove("d-none");
    }

    // 2. Role & PFP Verification
    fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
      if (status === 200 && data.user) {
        
        // A. Handle Admin Role
        const role = data.user.role;
        if (devToolButton && (role === "admin" || role === "rootadmin")) {
          devToolButton.classList.remove("d-none");
        }

        // B. Handle Floating Profile Picture (Injects into every page)
        const iconId = data.user.profile_pic || 1;
        
        // Create the image element dynamically
        const pfp = document.createElement("img");
        pfp.src = `images/pfp_${iconId}.png`;
        pfp.alt = "My Profile";
        pfp.className = "floating-pfp"; // Applies the CSS we added
        pfp.title = "Go to Profile";
        
        // Make it clickable -> Redirects to Profile
        pfp.onclick = function() {
            window.location.href = "userProfile.html";
        };

        // Add to the page body
        document.body.appendChild(pfp);
      }
      else if (status === 401 || status === 403) {
        localStorage.removeItem("token");
        location.reload(); 
      }
    }, "GET", null, token);

  } else {
    // Standard logged-out state
    if (loginButton) loginButton.classList.remove("d-none");
    if (registerButton) registerButton.classList.remove("d-none");
    if (profileButton) profileButton.classList.add("d-none");
    if (logoutButton) logoutButton.classList.add("d-none");
    if (devToolButton) devToolButton.classList.add("d-none");
    if (inventoryButton) inventoryButton.classList.add("d-none"); // NEW: Hide Inventory
  }

  // 3. Logout Handler
  if (logoutButton) {
    logoutButton.addEventListener("click", function (event) {
      event.preventDefault(); 
      localStorage.removeItem("token");
      window.location.href = "index.html";
    });
  }
});