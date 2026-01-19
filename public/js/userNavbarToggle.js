document.addEventListener("DOMContentLoaded", function () {
  const loginButton = document.getElementById("loginButton");
  const registerButton = document.getElementById("registerButton");
  const profileButton = document.getElementById("profileButton");
  const logoutButton = document.getElementById("logoutButton");
  const devToolButton = document.getElementById("devToolButton"); // Target the Dev Tool button

  const token = localStorage.getItem("token");

  if (token) {
    if (loginButton) loginButton.classList.add("d-none");
    if (registerButton) registerButton.classList.add("d-none");
    if (profileButton) profileButton.classList.remove("d-none");
    if (logoutButton) logoutButton.classList.remove("d-none");

    // Fetch user details to check for admin roles
    // Ensure this logic is in public/js/userNavbarToggle.js
    fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
      if (status === 200 && data.user) {
        // Log the role to the console to verify what the server is actually sending
        console.log("Detected User Role:", data.user.role); 
        
        const role = data.user.role;
        
        // Check for "admin" or "rootadmin" strings exactly
        if (devToolButton && (role === "admin" || role === "rootadmin")) {
          console.log("Role verified. Removing d-none from Dev Tool button.");
          devToolButton.classList.remove("d-none");
        }
      }
      else if (status === 401 || status === 403) {
        // If the token is in localStorage but the server rejects it, 
        // force the UI to reset to a logged-out state
        localStorage.removeItem("token");
        location.reload(); 
      }
    }, "GET", null, token);

  } else {
    if (loginButton) loginButton.classList.remove("d-none");
    if (registerButton) registerButton.classList.remove("d-none");
    if (profileButton) profileButton.classList.add("d-none");
    if (logoutButton) logoutButton.classList.add("d-none");
    if (devToolButton) devToolButton.classList.add("d-none");
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", function () {
      localStorage.removeItem("token");
      window.location.href = "index.html";
    });
  }
});