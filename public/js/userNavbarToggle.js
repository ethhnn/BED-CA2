// public/js/userNavbarToggle.js

document.addEventListener("DOMContentLoaded", function () {
  const loginButton = document.getElementById("loginButton");
  const registerButton = document.getElementById("registerButton");
  const profileButton = document.getElementById("profileButton");
  const logoutButton = document.getElementById("logoutButton");
  const devToolButton = document.getElementById("devToolButton"); 

  const token = localStorage.getItem("token");

  // 1. Initial UI State Setup
  if (token) {
    if (loginButton) loginButton.classList.add("d-none");
    if (registerButton) registerButton.classList.add("d-none");
    if (profileButton) profileButton.classList.remove("d-none");
    if (logoutButton) logoutButton.classList.remove("d-none");

    // 2. Role Verification for Protected UI Elements
    fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
      if (status === 200 && data.user) {
        console.log("Detected User Role:", data.user.role); 
        
        const role = data.user.role;
        
        // Show Dev Tool button only for admin levels
        if (devToolButton && (role === "admin" || role === "rootadmin")) {
          devToolButton.classList.remove("d-none");
        }
      }
      else if (status === 401 || status === 403) {
        // Handle invalid or expired tokens by forcing a logout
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
  }

  // 3. CSP-Compliant Logout Handler
  // This listener replaces any inline onclick attributes in the HTML files.
  if (logoutButton) {
    logoutButton.addEventListener("click", function (event) {
      event.preventDefault(); // Prevent standard button behavior
      localStorage.removeItem("token");
      window.location.href = "index.html";
    });
  }
});