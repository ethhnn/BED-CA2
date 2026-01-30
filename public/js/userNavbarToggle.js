//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Navbar Toggle Script
 * --------------------
 * Controls navbar visibility based on login state (JWT token) and user role.
 *
 * - If logged in: hides Login/Register, shows Profile/Logout (+ Inventory button)
 * - Fetches /auth/me to determine role (admin/rootadmin -> show Dev Tool button)
 * - Injects a floating profile picture (pfp) that links to userProfile.html
 * - Handles token expiry (401/403) by clearing token and reloading
 * - Handles logout click (clears token and returns to index)
 */
document.addEventListener("DOMContentLoaded", function () {
  // Grab navbar buttons (some may not exist on every page)
  const loginButton = document.getElementById("loginButton");
  const registerButton = document.getElementById("registerButton");
  const profileButton = document.getElementById("profileButton");
  const logoutButton = document.getElementById("logoutButton");
  const devToolButton = document.getElementById("devToolButton"); 
  const inventoryButton = document.getElementById("inventoryButton");

  // Read JWT token stored after login/register
  const token = localStorage.getItem("token");

  // 1) Initial UI state based on whether the user is logged in
  if (token) {
    // Logged-in state: show profile/logout, hide login/register
    if (loginButton) loginButton.classList.add("d-none");
    if (registerButton) registerButton.classList.add("d-none");
    if (profileButton) profileButton.classList.remove("d-none");
    if (logoutButton) logoutButton.classList.remove("d-none");

    // Show Inventory button if the user is not already on the inventory page
    const isInventoryPage = window.location.pathname.includes("inventory.html");
    if (inventoryButton && !isInventoryPage) {
        inventoryButton.classList.remove("d-none");
    }

    // 2) Fetch user info to verify role + profile picture (requires valid token)
    fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
      if (status === 200 && data.user) {
        
        // A) Role check: only admins/rootadmins can see the Dev Tool button
        const role = data.user.role;
        if (devToolButton && (role === "admin" || role === "rootadmin")) {
          devToolButton.classList.remove("d-none");
        }

        // B) Floating profile picture (added to every page dynamically)
        const iconId = data.user.profile_pic || 1;
        
        // Create the image element dynamically
        const pfp = document.createElement("img");
        pfp.src = `images/pfp_${iconId}.png`;
        pfp.alt = "My Profile";
        pfp.className = "floating-pfp";
        pfp.title = "Go to Profile";
        
        // Clicking the pfp navigates to the user profile page
        pfp.onclick = function() {
            window.location.href = "userProfile.html";
        };

        // Inject into the page
        document.body.appendChild(pfp);
      }
      else if (status === 401 || status === 403) {
        // Token invalid/expired -> clear and force a clean logged-out state
        localStorage.removeItem("token");
        location.reload(); 
      }
    }, "GET", null, token);

  } else {
    // Logged-out state: show login/register, hide profile/logout/admin/inventory
    if (loginButton) loginButton.classList.remove("d-none");
    if (registerButton) registerButton.classList.remove("d-none");
    if (profileButton) profileButton.classList.add("d-none");
    if (logoutButton) logoutButton.classList.add("d-none");
    if (devToolButton) devToolButton.classList.add("d-none");
    if (inventoryButton) inventoryButton.classList.add("d-none");
  }

  // 3) Logout click handler: clear token and return to landing page
  if (logoutButton) {
    logoutButton.addEventListener("click", function (event) {
      event.preventDefault(); 
      localStorage.removeItem("token");
      window.location.href = "index.html";
    });
  }
});