document.addEventListener("DOMContentLoaded", function () {
  const callback = (responseStatus, responseData) => {
    console.log("responseStatus:", responseStatus);
    console.log("responseData:", responseData);
    
    if (responseStatus == 200) {
      // Check if login was successful and a token was provided
      if (responseData.token) {
        // Store only the token in local storage
        localStorage.setItem("token", responseData.token);
        
        // Redirect back to the home page
        window.location.href = "index.html";
      }
    } else {
      // Show the warning card and display the error message
      warningCard.classList.remove("d-none");
      warningText.innerText = responseData.message || "LOGIN FAILED";
    }
  };

  const loginForm = document.getElementById("loginForm");
  const warningCard = document.getElementById("warningCard");
  const warningText = document.getElementById("warningText");

  loginForm.addEventListener("submit", function (event) {
    console.log("loginForm.addEventListener");
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const data = {
      username: username,
      password: password,
    };
    
    // Perform login request using utility from queryCmds.js
    fetchMethod(currentUrl + "/auth/login", callback, "POST", data);

    // Reset the form fields
    loginForm.reset();
  });
});