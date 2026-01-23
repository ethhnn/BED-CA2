// public/js/queryCmds.js
let isShowingTimeout = false; 

// UPDATED: Added 'suppressGlobalAuth' parameter at the end (defaults to false)
function fetchMethod(url, callback, method = "GET", data = null, token = null, suppressGlobalAuth = false) {
  const headers = {};
  if (data) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = "Bearer " + token;

  const options = { method: method.toUpperCase(), headers };
  if (options.method !== "GET" && data !== null) options.body = JSON.stringify(data);

  fetch(url, options)
    .then((response) => {
      const isLoginEndpoint = url.includes("/login");
      const parseJson = response.json().then((json) => json).catch(() => ({}));

      parseJson.then((responseData) => {
        
        // --- UPDATED LOGIC TO TRIGGER ON ANY PAGE ---
        if (!isLoginEndpoint && (response.status === 401 || response.status === 403)) {
          
          // NEW CHECK: If suppressGlobalAuth is true, skip the modal and let the page handle it
          if (suppressGlobalAuth) {
              callback(response.status, responseData);
              return;
          }

          console.warn("Unauthorized request. Triggering session timeout modal...");
          localStorage.removeItem("token");

          // Only skip if already on the login page (to avoid a loop)
          const isLoginPage = window.location.pathname.includes("loginUser.html");

          if (!isLoginPage && !isShowingTimeout) {
            isShowingTimeout = true; 
            showSessionModal();      
          }
          return; 
        }
        // --- END UPDATED LOGIC ---

        callback(response.status, responseData);
      });
    })
    .catch((error) => {
      console.error(`Error from ${method} ${url}:`, error);
      callback(500, { message: "Network error" });
    });
}

// Function to inject and show the 8-bit modal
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
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // FIX: Add event listener via JavaScript instead of inline HTML
    const loginBtn = document.getElementById("timeout-login-btn");
    if (loginBtn) {
        loginBtn.addEventListener("click", function() {
            window.location.replace('loginUser.html');
        });
    }
}