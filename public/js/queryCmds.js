function fetchMethod(url, callback, method = "GET", data = null, token = null) {
  const headers = {};

  if (data) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  let options = {
    method: method.toUpperCase(),
    headers: headers,
  };

  if (method.toUpperCase() !== "GET" && data !== null) {
    options.body = JSON.stringify(data);
  }

  fetch(url, options)
    .then((response) => {
      // NEW LOGIC: Handle expired or invalid tokens automatically
      if (response.status === 401 || response.status === 403) {
        console.warn("Session expired or unauthorized. Logging out...");
        localStorage.removeItem("token");
        
        // Only redirect if we aren't already on the login or index page to avoid loops
        if (!window.location.pathname.includes("loginUser.html") && 
            !window.location.pathname.includes("index.html")) {
          window.location.href = "loginUser.html";
        }
        return;
      }

      if (response.status == 204) {
        callback(response.status, {});
      } else {
        response.json().then((responseData) => callback(response.status, responseData));
      }
    })
    .catch((error) => console.error(`Error from ${method} ${url}:`, error));
}