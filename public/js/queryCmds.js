function fetchMethod(url, callback, method = "GET", data = null, token = null) {
  const headers = {};

  if (data) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = "Bearer " + token;

  const options = {
    method: method.toUpperCase(),
    headers
  };

  if (options.method !== "GET" && data !== null) {
    options.body = JSON.stringify(data);
  }

  fetch(url, options)
    .then((response) => {
      const isLoginEndpoint = url.includes("/login");

      // Safely parse JSON (even if body is empty)
      const parseJson = response
        .json()
        .then((json) => json)
        .catch(() => ({}));

      parseJson.then((responseData) => {
        // Only auto-logout/redirect for protected endpoints (NOT login)
        if (!isLoginEndpoint && (response.status === 401 || response.status === 403)) {
          console.warn("Session expired or unauthorized. Logging out...");
          localStorage.removeItem("token");

          if (
            !window.location.pathname.includes("loginUser.html") &&
            !window.location.pathname.includes("index.html")
          ) {
            window.location.href = "loginUser.html";
          }
          return;
        }

        // Always return status + data to the caller (needed for login warnings)
        callback(response.status, responseData);
      });
    })
    .catch((error) => {
      console.error(`Error from ${method} ${url}:`, error);
      callback(500, { message: "Network error" });
    });
}
