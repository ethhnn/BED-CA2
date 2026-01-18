document.addEventListener("DOMContentLoaded", function () {
  const signupForm = document.getElementById("signupForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");

  // This stops standard browser "bubble" pop-ups so your custom card shows instead
  signupForm.addEventListener("invalid", (e) => {
      e.preventDefault();
  }, true);

  signupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    
    // Always hide card at start of submit to clear old errors
    warningCard.classList.add("d-none");

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // --- MANUAL VALIDATION (Triggers the 8-bit Card) ---
    if (!username || !email || !password || !confirmPassword) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "DATA MISSING: FILL ALL TERMINAL FIELDS.";
      return;
    }

    // Email format check
    if (!email.includes("@")) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "INVALID EMAIL: SECTOR NOT RECOGNIZED.";
      return;
    }

    // Password matching
    if (password !== confirmPassword) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "PASSWORDS DO NOT MATCH!";
      return;
    }

    // Minimum password length matching backend requirements
    if (password.length < 8) {
      warningCard.classList.remove("d-none");
      warningText.innerText = "SECURITY ERROR: PASSWORD TOO SHORT (MIN 8).";
      return;
    }

    const data = { username, email, password };

    const callback = (responseStatus, responseData) => {
      if (responseStatus == 200 || responseStatus == 201) {
        if (responseData.token) {
          localStorage.setItem("token", responseData.token);
          window.location.href = "index.html";
        }
      } else {
        // Show server-side errors (e.g., User already exists) in the card
        warningCard.classList.remove("d-none");
        warningText.innerText = responseData.message || "REGISTRATION FAILED.";
      }
    };

    fetchMethod(currentUrl + "/auth/register", callback, "POST", data);
  });
});