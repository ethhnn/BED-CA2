document.addEventListener("DOMContentLoaded", function () {
  const leaderboardBody = document.getElementById("leaderboard-body");

  // Function to fetch and display the Top 10 users
  const displayLeaderboard = (status, data) => {
    if (status === 200) {
      leaderboardBody.innerHTML = ""; // Clear the loading state

      if (data.length === 0) {
        leaderboardBody.innerHTML = `<tr><td colspan="3" class="text-center">NO DATA FOUND...</td></tr>`;
        return;
      }

      data.forEach((user, index) => {
        const row = `
            <tr class="leaderboard-row align-middle">
            <td class="rank-col fw-bold">${index + 1}</td>
            <td class="text-uppercase">
                <a href="playerProfile.html?id=${user.user_id}" class="player-link text-decoration-none">
                ${user.username}
                </a>
            </td>
            <td class="text-end pts-glow">${user.points} PTS</td>
            </tr>`;
        leaderboardBody.innerHTML += row;
        });
    } else {
      leaderboardBody.innerHTML = `<tr><td colspan="3" class="text-center text-danger">CRITICAL ERROR: FAILED TO LOAD</td></tr>`;
    }
  };

  // Initial fetch for Top 10 users using your utility
  // currentUrl is defined in public/js/getCurrentURL.js
  // fetchMethod is defined in public/js/queryCmds.js
  fetchMethod(`${currentUrl}/users/leaderboard/top10`, displayLeaderboard);
});