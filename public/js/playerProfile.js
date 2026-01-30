//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Player Profile Page Script
 * --------------------------
 * Displays another user's public profile:
 * - fetches and displays user stats (username, role, points)
 * - shows the user's creature collection
 * - loads challenge completion history with pagination
 *
 * Profile is identified via URL query parameter (?id=).
 */
document.addEventListener("DOMContentLoaded", function () {
    // Extract user ID from URL query string
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('id'); 
    const token = localStorage.getItem("token");

    // Pagination state for completion history
    let allCompletions = [];
    let currentCount = 0;
    const itemsPerPage = 4;
    const historyList = document.getElementById("completion-list");
    const loadMoreBtn = document.getElementById("load-more-btn");

    // Redirect if no valid user ID is provided
    if (!userId || userId === "undefined" || userId === "null") {
        window.location.href = "index.html";
        return;
    }

    // ======================================
    // 1. FETCH USER PROFILE INFORMATION
    // ======================================
    fetchMethod(`${currentUrl}/users/${userId}`, (status, data) => {
        const user = Array.isArray(data) ? data[0] : data;

        if (status === 200 && user && (user.username || user.user_id)) {
            document.getElementById("player-username").innerText = (user.username || "UNKNOWN").toUpperCase();
            document.getElementById("player-points").innerText = `${user.points || 0} PTS`;
            document.getElementById("player-role").innerText = (user.role || "USER").toUpperCase();
        } else {
            document.getElementById("player-username").innerText = "PLAYER NOT FOUND";
        }
    }, "GET", null, token);

    // ======================================
    // 2. FETCH USER CREATURE COLLECTION
    // ======================================
    fetchMethod(`${currentUrl}/creature/all/${userId}`, (status, data) => {
        const list = document.getElementById("creature-list");
        list.innerHTML = ""; 

        if (status === 200 && Array.isArray(data) && data.length > 0) {
            data.forEach(creature => {
                const isActive = Number(creature.is_active) === 1; 
                const itemClass = isActive ? "unlocked" : "locked";
                const imageName = `${creature.name.toLowerCase()}_${creature.stage}`;

                list.innerHTML += `
                <div class="creature-card-mini">
                    <div class="dex-item ${itemClass} p-3">
                        <img src="images/${imageName}.png" 
                            class="pixelated-img mb-2"
                            onerror="this.src='images/logo.png'">
                        <div class="fw-bold">${creature.name.toUpperCase()}</div>
                        <div class="small text-muted">STAGE ${creature.stage}</div>
                        ${isActive ? '<div class="mt-2 text-success" style="font-size:8px;">[ ACTIVE ]</div>' : ''}
                    </div>
                </div>`;
            });
        } else if (status === 401) {
            list.innerHTML = '<p class="text-center text-danger w-100" style="text-shadow: 1px 1px 0 #000;">LOGIN REQUIRED TO VIEW COLLECTION</p>';
        } else {
            list.innerHTML = '<p class="text-center text-muted w-100">NO CREATURES FOUND IN THIS COLLECTION.</p>';
        }
    }, "GET", null, token, true);

    // ======================================
    // 3. FETCH COMPLETION HISTORY (PAGINATED)
    // ======================================
    fetchMethod(`${currentUrl}/users/${userId}/completions`, (status, data) => {
        historyList.innerHTML = "";

        if (status === 200 && Array.isArray(data) && data.length > 0) {
            allCompletions = data; // Store all data
            renderNextBatch();     // Render first batch
            
            // Show "Load More" button if needed
            if (allCompletions.length > itemsPerPage) {
                loadMoreBtn.classList.remove("d-none");
                loadMoreBtn.addEventListener("click", renderNextBatch);
            }

        } else if (status === 401) {
            historyList.innerHTML = `<tr><td colspan="3" class="text-center text-danger py-4" style="text-shadow: 1px 1px 0 #000;">LOGIN REQUIRED TO VIEW HISTORY</td></tr>`;
        } else if (status === 404) {
            historyList.innerHTML = `<tr><td colspan="3" class="text-center text-muted py-4">NO RECENT ACTIVITY</td></tr>`;
        } else {
            historyList.innerHTML = `<tr><td colspan="3" class="text-center text-danger py-4">ERROR LOADING HISTORY</td></tr>`;
        }
    }, "GET", null, token, true);

    // ======================================
    // HELPER: RENDER NEXT BATCH OF HISTORY
    // ======================================
    function renderNextBatch() {
        const nextItems = allCompletions.slice(currentCount, currentCount + itemsPerPage);
        
        nextItems.forEach(log => {
            const date = new Date(log.completed_at).toLocaleDateString();
            const row = `
            <tr class="leaderboard-row">
                <td class="text-white small" style="opacity: 0.9;">${date}</td>
                <td class="text-white small text-uppercase">
                    ${log.description}
                    ${log.details ? `<br><span class="text-white" style="font-size:8px; opacity: 0.8;">NOTE: ${log.details}</span>` : ''}
                </td>
                <td class="text-end pts-glow">+${log.points}</td>
            </tr>`;
            historyList.innerHTML += row;
        });

        currentCount += nextItems.length;

        // Hide button when all records are shown
        if (currentCount >= allCompletions.length) {
            loadMoreBtn.classList.add("d-none");
        }
    }
});