//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Signup Page Script
 * ------------------
 * Handles user registration logic:
 * - prevents default browser validation popups
 * - performs manual client-side validation
 * - displays errors using a custom warning card
 * - submits registration data to the backend
 * - stores JWT token on successful signup
 */

document.addEventListener("DOMContentLoaded", function () {
  // ==========================================
  // 1. DOM ELEMENT REFERENCES
  // ==========================================
  const signupForm = document.getElementById("signupForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");

  // ==========================================
  // 2. DISABLE DEFAULT BROWSER VALIDATION UI
  // ==========================================
  // Prevents native browser "bubble" tooltips so
  // the custom 8-bit warning card is used instead
  signupForm.addEventListener("invalid", (e) => {
      e.preventDefault();
  }, true);

  // ==========================================
  // 3. FORM SUBMISSION HANDLER
  // ==========================================
  signupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    
    // Always reset warning state before new attempt
    warningCard.classList.add("d-none");

    // Collect and sanitise user input
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // ==========================================
    // 4. MANUAL CLIENT-SIDE VALIDATION
    // ==========================================
    // Check for missing fields
    if (!username || !email || !password || !confirmPassword) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "DATA MISSING: FILL ALL TERMINAL FIELDS.";
      return;
    }

    // Basic email format validation
    if (!email.includes("@")) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "INVALID EMAIL: SECTOR NOT RECOGNIZED.";
      return;
    }

    // Password match validation
    if (password !== confirmPassword) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "PASSWORDS DO NOT MATCH!";
      return;
    }

    // Enforce backend password length requirement
    if (password.length < 8) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "SECURITY ERROR: PASSWORD TOO SHORT (MIN 8).";
      return;
    }

    // ==========================================
    // 5. SEND REGISTRATION REQUEST
    // ==========================================
    const data = { username, email, password };

    const callback = (responseStatus, responseData) => {
      if (responseStatus == 200 || responseStatus == 201) {
        // Store JWT token and redirect on success
        if (responseData.token) {
          localStorage.setItem("token", responseData.token);
          window.location.href = "index.html";
        }
      } else {
        // Display backend validation errors (e.g. duplicate user)
        warningCard.classList.remove("d-none");
        warningText.innerText = responseData.message || "REGISTRATION FAILED.";
      }
    };

    fetchMethod(currentUrl + "/auth/register", callback, "POST", data);
  });
});