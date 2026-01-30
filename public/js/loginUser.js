//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Login Page Script
 * -----------------
 * Handles user authentication:
 * - form submission and client-side validation
 * - sending login credentials to the backend
 * - storing JWT token on successful login
 * - displaying error messages on failed attempts
 */

document.addEventListener("DOMContentLoaded", function () {
  // Cache commonly used DOM elements
  const loginForm = document.getElementById("loginForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");

  // Callback to handle login API responses
  const callback = (responseStatus, responseData) => {
    console.log("Login Status:", responseStatus);
    
    // Successful login → store token and redirect
    if (responseStatus === 200 || responseStatus === 201) {
      if (responseData.token) {
        localStorage.setItem("token", responseData.token);
        window.location.href = "index.html";
      }
      // Failed login → show warning message
    } else {
      if (warningCard && warningText) {
        warningCard.classList.remove("d-none"); // Remove Bootstrap hide class
        warningText.innerText = (responseData.message || "AUTHENTICATION FAILED").toUpperCase();
      }
    }
  };

  // Attach submit handler if login form exists
  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      // Hide previous warnings on new attempt
      if (warningCard) warningCard.classList.add("d-none");

      const usernameField = document.getElementById("username");
      const passwordField = document.getElementById("password");

      const username = usernameField.value.trim();
      const password = passwordField.value;

      // Basic client-side validation
      if (!username || !password) {
        if (warningCard) {
          warningCard.classList.remove("d-none");
          warningText.innerText = "DATA MISSING: ENTER CREDENTIALS.";
        }
        return;
      }

      const data = {
        username: username,
        password: password,
      };
      
      // Send login request to backend
      fetchMethod(currentUrl + "/auth/login", callback, "POST", data);
    });
  }
});