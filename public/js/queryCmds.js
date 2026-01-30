//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Global Fetch Utility (queryCmds.js)
 * ----------------------------------
 * Centralised wrapper for all API requests.
 *
 * Responsibilities:
 * - standardise fetch calls (headers, method, body)
 * - attach JWT token when provided
 * - globally handle 401 / 403 session expiry
 * - optionally suppress global auth handling for specific pages
 *
 * Also injects a session-timeout modal when authentication expires.
 */
// Prevents multiple timeout modals from appearing at once
let isShowingTimeout = false; 

/**
 * fetchMethod
 * -----------
 * Wrapper around fetch() used across the entire frontend.
 *
 * @param {string} url - API endpoint
 * @param {function} callback - handler for (status, responseData)
 * @param {string} method - HTTP method (default: GET)
 * @param {object|null} data - request body payload
 * @param {string|null} token - JWT token (optional)
 * @param {boolean} suppressGlobalAuth - disables global 401/403 handling if true
 */
function fetchMethod(url, callback, method = "GET", data = null, token = null, suppressGlobalAuth = false) {
  // Build request headers
  const headers = {};
  if (data) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = "Bearer " + token;

  // Configure fetch options
  const options = { method: method.toUpperCase(), headers };
  if (options.method !== "GET" && data !== null) options.body = JSON.stringify(data);

  fetch(url, options)
    .then((response) => {
      const isLoginEndpoint = url.includes("/login");
      // Attempt to parse JSON response safely
      const parseJson = response.json().then((json) => json).catch(() => ({}));

      parseJson.then((responseData) => {
        
        // =====================================
        // GLOBAL AUTH HANDLING (401 / 403)
        // =====================================
        if (!isLoginEndpoint && (response.status === 401 || response.status === 403)) {
          
          // Allow page-level handling if suppression is enabled
          if (suppressGlobalAuth) {
              callback(response.status, responseData);
              return;
          }

          console.warn("Unauthorized request. Triggering session timeout modal...");
          localStorage.removeItem("token");

          // Avoid infinite redirect loop on login page
          const isLoginPage = window.location.pathname.includes("loginUser.html");

          if (!isLoginPage && !isShowingTimeout) {
            isShowingTimeout = true; 
            showSessionModal();      
          }
          return; 
        }

        // Normal response flow
        callback(response.status, responseData);
      });
    })
    .catch((error) => {
      console.error(`Error from ${method} ${url}:`, error);
      callback(500, { message: "Network error" });
    });
}

/**
 * showSessionModal
 * ----------------
 * Injects and displays a full-screen session timeout modal.
 * Forces user to re-authenticate after token expiration.
 */
function showSessionModal() {
    const modalHtml = `
        <div id="session-modal-overlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.9); z-index:10000; display:flex; align-items:center; justify-content:center; image-rendering:pixelated; pointer-events: all;">
            <div class="profile-card p-5 text-center" style="max-width:400px; border:4px solid var(--cyber-blue); background:var(--container-bg); position: relative; z-index: 10001;">
                <h2 class="text-cyber mb-4">SESSION TIMEOUT</h2>
                <p class="text-white mb-4" style="font-size:10px; line-height:1.6;">SESSION PROTOCOL TERMINATED.<br>PLEASE RE-AUTHENTICATE TO CONTINUE.</p>
                <button id="timeout-login-btn" class="btn-pixel btn-blue w-100" style="cursor: pointer; pointer-events: auto;">RETURN TO LOGIN</button>
            </div>
        </div>
    `;
    // Inject modal into DOM
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // Redirect user back to login on confirmation
    const loginBtn = document.getElementById("timeout-login-btn");
    if (loginBtn) {
        loginBtn.addEventListener("click", function() {
            window.location.replace('loginUser.html');
        });
    }
}