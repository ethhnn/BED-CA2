document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    // ==========================================
    // 0. TAB LOGIC (CSP FRIENDLY)
    // ==========================================
    // This fixes the issue where tabs weren't switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.admin-section');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // 1. Remove active class from all buttons and sections
            tabButtons.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            // 2. Add active class to clicked button
            this.classList.add('active');

            // 3. Show corresponding section
            const tabId = this.getAttribute('data-tab');
            const targetSection = document.getElementById(`${tabId}-section`);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });

    // Modal instances
    const editModalEl = document.getElementById('editChallengeModal');
    const editModal = new bootstrap.Modal(editModalEl);
    const invModalEl = document.getElementById('inventoryModal');
    const invModal = new bootstrap.Modal(invModalEl);

    // ==========================================
    // 1. CHALLENGE MANAGEMENT
    // ==========================================

    // LOAD CHALLENGES (Uses GET /challenges)
    const loadChallenges = () => {
        const container = document.getElementById("challenge-list-container");
        container.innerHTML = '<p class="text-muted">LOADING DATA...</p>'; // User feedback
        
        fetchMethod(`${currentUrl}/challenges`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                container.innerHTML = data.map(c => `
                    <div class="profile-card p-3 mb-3 d-flex justify-content-between align-items-center">
                        <div>
                            <h5 class="text-white mb-1" style="font-family:'Courier New'; font-weight:bold;">${c.description}</h5>
                            <span class="text-cyber small">${c.points} PTS</span>
                            <span class="text-muted small ms-2">ID: ${c.challenge_id}</span>
                        </div>
                        <div>
                            <button class="btn btn-sm btn-outline-info me-2 edit-chal-btn" data-id="${c.challenge_id}" style="border-radius:0;">EDIT</button>
                            <button class="btn btn-sm btn-outline-danger delete-chal-btn" data-id="${c.challenge_id}" style="border-radius:0;">DEL</button>
                        </div>
                    </div>
                `).join('');

                // Attach Listeners
                document.querySelectorAll('.delete-chal-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => deleteChallenge(e.target.getAttribute('data-id')));
                });
                document.querySelectorAll('.edit-chal-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => openEditModal(e.target.getAttribute('data-id')));
                });
            } else {
                container.innerHTML = `<p class="text-danger">FAILED TO LOAD CHALLENGES. ARE YOU ADMIN?</p>`;
            }
        }, "GET", null, token);
    };

    // CREATE CHALLENGE (Uses POST /challenges)
    const createForm = document.getElementById("create-challenge-form");
    if (createForm) {
        createForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const desc = document.getElementById("new-challenge-desc").value;
            const pts = document.getElementById("new-challenge-points").value;

            fetchMethod(`${currentUrl}/challenges`, (status, data) => {
                if (status === 201) {
                    alert("CHALLENGE CREATED");
                    createForm.reset();
                    loadChallenges();
                } else {
                    alert("ERROR: " + (data.message || "UNAUTHORIZED"));
                }
            }, "POST", { description: desc, points: pts }, token);
        });
    }

    // DELETE CHALLENGE (Uses DELETE /challenges/:id)
    const deleteChallenge = (id) => {
        if (!confirm("DELETE THIS CHALLENGE PERMANENTLY?")) return;

        fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
            if (status === 204 || status === 200) {
                loadChallenges();
            } else {
                alert("ERROR: " + (data.message || "COULD NOT DELETE"));
            }
        }, "DELETE", null, token);
    };

    // OPEN EDIT MODAL - FETCH SINGLE (Uses GET /challenges/:id)
    const openEditModal = (id) => {
        fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
            if (status === 200 && Array.isArray(data) && data.length > 0) {
                const item = data[0]; 
                
                document.getElementById("edit-id").value = id;
                document.getElementById("edit-desc").value = item.description || ""; 
                document.getElementById("edit-points").value = item.points || 0;
                
                editModal.show();
            } else {
                alert("ERROR FETCHING DETAILS. CHECK CONSOLE.");
            }
        }, "GET", null, token);
    };

    // UPDATE CHALLENGE (Uses PUT /challenges/:id)
    const saveBtn = document.getElementById("save-challenge-btn");
    if (saveBtn) {
        saveBtn.addEventListener("click", () => {
            const id = document.getElementById("edit-id").value;
            const desc = document.getElementById("edit-desc").value;
            const pts = document.getElementById("edit-points").value;

            fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
                if (status === 200) {
                    alert("UPDATE SUCCESSFUL");
                    editModal.hide();
                    loadChallenges();
                } else {
                    alert("ERROR: " + (data.message || "UPDATE FAILED"));
                }
            }, "PUT", { description: desc, points: pts }, token);
        });
    }

    // ==========================================
    // 2. USER MANAGEMENT
    // ==========================================

    // LOAD USERS (Uses GET /users)
    const loadUsers = () => {
        const tbody = document.getElementById("user-list-body");
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">LOADING USERS...</td></tr>';

        fetchMethod(`${currentUrl}/users`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                tbody.innerHTML = data.map(u => `
                    <tr>
                        <td>${u.user_id}</td>
                        <td>${u.username}</td>
                        <td>${u.email}</td>
                        <td>
                            <select class="form-select form-select-sm bg-dark text-white border-secondary role-select" data-id="${u.user_id}">
                                <option value="user" ${u.role === 'user' ? 'selected' : ''}>USER</option>
                                <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>ADMIN</option>
                            </select>
                        </td>
                        <td class="text-cyber">${u.points}</td>
                        <td class="text-end">
                            <button class="btn btn-sm btn-outline-warning me-1 role-save-btn" data-id="${u.user_id}">SAVE ROLE</button>
                            <button class="btn btn-sm btn-outline-primary me-1 inv-view-btn" data-id="${u.user_id}" data-name="${u.username}">INV</button>
                            <button class="btn btn-sm btn-outline-danger delete-user-btn" data-id="${u.user_id}">DEL</button>
                        </td>
                    </tr>
                `).join('');

                // Attach Event Listeners
                document.querySelectorAll('.delete-user-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => deleteUser(e.target.getAttribute('data-id')));
                });
                document.querySelectorAll('.role-save-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const uid = e.target.getAttribute('data-id');
                        const newRole = document.querySelector(`.role-select[data-id="${uid}"]`).value;
                        updateUserRole(uid, newRole);
                    });
                });
                document.querySelectorAll('.inv-view-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => viewInventory(e.target.getAttribute('data-id'), e.target.getAttribute('data-name')));
                });
            } else {
                 tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger">ACCESS DENIED OR ERROR</td></tr>';
            }
        }, "GET", null, token);
    };

    // DELETE USER (Uses DELETE /users/:id)
    const deleteUser = (id) => {
        if (!confirm("WARNING: DELETE USER PERMANENTLY? THIS CANNOT BE UNDONE.")) return;

        fetchMethod(`${currentUrl}/users/${id}`, (status, data) => {
            if (status === 204 || status === 200) {
                alert("USER DELETED.");
                loadUsers();
            } else {
                alert("ERROR: " + (data.message || "FAILED"));
            }
        }, "DELETE", null, token);
    };

    // UPDATE ROLE (Uses PUT /users/:id/role)
    const updateUserRole = (id, role) => {
        fetchMethod(`${currentUrl}/users/${id}/role`, (status, data) => {
            if (status === 200) {
                alert("ROLE UPDATED SUCCESSFULLY.");
            } else {
                alert("ERROR: " + (data.message || "FAILED"));
            }
        }, "PUT", { role: role }, token);
    };

    // VIEW INVENTORY (Uses GET /users/:id/inventory)
    const viewInventory = (id, username) => {
        document.getElementById("inv-modal-title").innerText = `INVENTORY: ${username.toUpperCase()}`;
        const container = document.getElementById("admin-inventory-grid");
        container.innerHTML = "LOADING...";

        fetchMethod(`${currentUrl}/users/${id}/inventory`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                if (data.length === 0) {
                    container.innerHTML = `<p class="text-muted w-100 text-center">EMPTY INVENTORY</p>`;
                } else {
                    container.innerHTML = data.map(item => `
                        <div class="col-md-4">
                            <div class="border border-secondary p-2 text-center">
                                <p class="text-white small mb-1">${item.name}</p>
                                <p class="text-cyber small">QTY: ${item.quantity}</p>
                                <button class="btn btn-sm btn-danger w-100 del-item-btn" style="font-size:10px;" 
                                    data-uid="${id}" data-iid="${item.item_id}">REMOVE</button>
                            </div>
                        </div>
                    `).join('');
                    
                    document.querySelectorAll('.del-item-btn').forEach(btn => {
                        btn.addEventListener('click', (e) => {
                            removeItem(e.target.getAttribute('data-uid'), e.target.getAttribute('data-iid'));
                        });
                    });
                }
                invModal.show();
            } else {
                container.innerHTML = `<p class="text-danger">ERROR LOADING INVENTORY</p>`;
                invModal.show();
            }
        }, "GET", null, token);
    };

    // REMOVE ITEM (Uses DELETE /users/:id/inventory/:item)
    const removeItem = (userId, itemId) => {
        if(!confirm("REMOVE ITEM FROM USER INVENTORY?")) return;

        fetchMethod(`${currentUrl}/users/${userId}/inventory/${itemId}`, (status, data) => {
            if (status === 204 || status === 200) {
                const title = document.getElementById("inv-modal-title").innerText.replace("INVENTORY: ", "");
                viewInventory(userId, title); // Refresh view
            } else {
                alert("ERROR REMOVING ITEM");
            }
        }, "DELETE", null, token);
    };

    // INITIAL LOAD
    loadChallenges();
    loadUsers();
});