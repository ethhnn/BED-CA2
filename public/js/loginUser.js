document.addEventListener("DOMContentLoaded", function () {
  // 1. Initialize elements at the top of the scope
  const loginForm = document.getElementById("loginForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");

  // 2. Define the callback inside the listener so it can access the variables
  const callback = (responseStatus, responseData) => {
    console.log("Login Status:", responseStatus);
    
    if (responseStatus === 200 || responseStatus === 201) {
      if (responseData.token) {
        localStorage.setItem("token", responseData.token);
        window.location.href = "index.html";
      }
    } else {
      // 3. Force visibility for ALL other errors (401, 404, 500, etc.)
      if (warningCard && warningText) {
        warningCard.classList.remove("d-none"); // Remove Bootstrap hide class
        warningText.innerText = (responseData.message || "AUTHENTICATION FAILED").toUpperCase();
      }
    }
  };

  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      // Clear previous warnings at the start of a new attempt
      if (warningCard) warningCard.classList.add("d-none");

      const usernameField = document.getElementById("username");
      const passwordField = document.getElementById("password");

      const username = usernameField.value.trim();
      const password = passwordField.value;

      // Front-end validation check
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
      
      // Send request to backend
      fetchMethod(currentUrl + "/auth/login", callback, "POST", data);
    });
  }
});