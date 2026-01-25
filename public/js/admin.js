document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    let currentUser = null;

    // 1. FETCH CURRENT USER
    fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
        if (status === 200) {
            currentUser = data.user ? data.user : data;
            initAdminPage();
        } else {
            console.error("Could not fetch current user info");
            window.location.href = "loginUser.html";
        }
    }, "GET", null, token);

    function initAdminPage() {
        // --- TABS ---
        const tabButtons = document.querySelectorAll('.tab-btn');
        const sections = document.querySelectorAll('.admin-section');

        tabButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                tabButtons.forEach(b => b.classList.remove('active'));
                sections.forEach(s => s.classList.remove('active'));
                this.classList.add('active');
                const tabId = this.getAttribute('data-tab');
                const targetSection = document.getElementById(`${tabId}-section`);
                if (targetSection) targetSection.classList.add('active');
            });
        });

        // --- MODALS ---
        const editModalEl = document.getElementById('editChallengeModal');
        const editModal = new bootstrap.Modal(editModalEl);
        const invModalEl = document.getElementById('inventoryModal');
        const invModal = new bootstrap.Modal(invModalEl);

        // --- HELPER: Reusable Warning Logic ---
        const showWarning = (cardId, textId, message) => {
            const warningCard = document.getElementById(cardId);
            const warningText = document.getElementById(textId);
            if (warningCard && warningText) {
                warningText.innerText = message;
                warningCard.classList.remove("d-none");
                
                // Auto-hide after 5 seconds
                setTimeout(() => {
                    warningCard.classList.add("d-none");
                }, 5000);
            } else {
                alert(message);
            }
        };

        // --- LOAD CHALLENGES ---
        const loadChallenges = () => {
            const container = document.getElementById("challenge-list-container");
            container.innerHTML = '<p class="text-muted">LOADING DATA...</p>';
            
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

                    document.querySelectorAll('.delete-chal-btn').forEach(btn => {
                        btn.addEventListener('click', (e) => deleteChallenge(e.target.getAttribute('data-id')));
                    });
                    document.querySelectorAll('.edit-chal-btn').forEach(btn => {
                        btn.addEventListener('click', (e) => openEditModal(e.target.getAttribute('data-id')));
                    });
                } else {
                    container.innerHTML = `<p class="text-danger">FAILED TO LOAD. ARE YOU ADMIN?</p>`;
                }
            }, "GET", null, token);
        };

        // --- CREATE CHALLENGE ---
        const createForm = document.getElementById("create-challenge-form");
        if (createForm) {
            createForm.addEventListener("submit", function(e) {
                e.preventDefault();
                const descInput = document.getElementById("new-challenge-desc");
                const ptsInput = document.getElementById("new-challenge-points");
                
                const desc = descInput.value.trim();
                const pts = ptsInput.value.trim();

                // Validate Create Form
                if (!desc || !pts) {
                    showWarning("warningCard", "warningText", "MISSING DESCRIPTION OR POINTS");
                    return;
                }

                fetchMethod(`${currentUrl}/challenges`, (status, data) => {
                    if (status === 201) {
                        alert("CHALLENGE CREATED SUCCESSFULLY");
                        createForm.reset();
                        document.getElementById("warningCard").classList.add("d-none");
                        loadChallenges();
                    } else {
                        showWarning("warningCard", "warningText", "ERROR: " + (data.message || "UNAUTHORIZED"));
                    }
                }, "POST", { description: desc, points: pts }, token);
            });
        }

        const deleteChallenge = (id) => {
            if (!confirm("DELETE THIS CHALLENGE PERMANENTLY?")) return;
            fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
                if (status === 204 || status === 200) loadChallenges();
                else alert("ERROR: " + (data.message || "COULD NOT DELETE"));
            }, "DELETE", null, token);
        };

        // --- OPEN EDIT MODAL ---
        const openEditModal = (id) => {
            // Hide any previous edit warning
            document.getElementById("editWarningCard").classList.add("d-none");

            // Fetch details to populate form
            fetchMethod(`${currentUrl}/challenges/admin/${id}`, (status, data) => {
                if (status === 200 && Array.isArray(data) && data.length > 0) {
                    const item = data[0]; 
                    document.getElementById("edit-id").value = id;
                    document.getElementById("edit-desc").value = item.description || ""; 
                    document.getElementById("edit-points").value = item.points || 0;
                    editModal.show();
                } else {
                    alert("ERROR FETCHING DETAILS OR ID NOT FOUND.");
                }
            }, "GET", null, token);
        };

        // --- SAVE EDITED CHALLENGE ---
        const saveBtn = document.getElementById("save-challenge-btn");
        if (saveBtn) {
            saveBtn.addEventListener("click", () => {
                const id = document.getElementById("edit-id").value;
                const desc = document.getElementById("edit-desc").value.trim();
                const pts = document.getElementById("edit-points").value.trim();

                // Validate Edit Form
                if (!desc || !pts) {
                    showWarning("editWarningCard", "editWarningText", "FIELDS CANNOT BE EMPTY");
                    return;
                }

                fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
                    if (status === 200) {
                        alert("UPDATE SUCCESSFUL");
                        editModal.hide();
                        loadChallenges();
                    } else {
                        showWarning("editWarningCard", "editWarningText", "ERROR: " + (data.message || "UPDATE FAILED"));
                    }
                }, "PUT", { description: desc, points: pts }, token);
            });
        }

        // --- USER MANAGEMENT ---
        const loadUsers = () => {
            const tbody = document.getElementById("user-list-body");
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">LOADING USERS...</td></tr>';

            fetchMethod(`${currentUrl}/users`, (status, data) => {
                if (status === 200 && Array.isArray(data)) {
                    
                    const myRole = currentUser.role;
                    const myId = currentUser.user_id;

                    // Filter users based on role
                    const visibleUsers = data.filter(u => {
                        if (myRole === 'admin' && u.role === 'rootadmin') return false;
                        return true;
                    });

                    tbody.innerHTML = visibleUsers.map(u => {
                        const isMe = u.user_id === myId;
                        const targetIsAdmin = u.role === 'admin';
                        const targetIsRoot = u.role === 'rootadmin';
                        
                        let canEdit = true;
                        let canDelete = true;

                        if (isMe) { canEdit = false; canDelete = false; }
                        if (myRole === 'admin' && (targetIsAdmin || targetIsRoot)) { canEdit = false; canDelete = false; }
                        
                        let roleHtml = '';
                        if (canEdit) {
                            roleHtml = `
                                <select class="form-select form-select-sm bg-dark text-white border-secondary role-select" data-id="${u.user_id}">
                                    <option value="user" ${u.role === 'user' ? 'selected' : ''}>USER</option>
                                    <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>ADMIN</option>
                                    ${myRole === 'rootadmin' ? `<option value="rootadmin" ${u.role === 'rootadmin' ? 'selected' : ''}>ROOT</option>` : ''}
                                </select>
                            `;
                        } else {
                            const badgeColor = u.role === 'rootadmin' ? 'bg-danger' : (u.role === 'admin' ? 'bg-warning text-dark' : 'bg-secondary');
                            roleHtml = `<span class="badge ${badgeColor}">${u.role.toUpperCase()}</span>`;
                        }

                        // NEW: Points Column Logic (Editable Input)
                        let pointsHtml = `<span class="text-cyber">${u.points}</span>`;
                        if (canEdit) {
                            pointsHtml = `
                                <div class="input-group input-group-sm" style="min-width: 120px;">
                                    <input type="number" class="form-control bg-dark text-white border-secondary text-end points-input" data-id="${u.user_id}" value="${u.points}">
                                    <button class="btn btn-outline-success points-save-btn" data-id="${u.user_id}">✓</button>
                                </div>
                            `;
                        }

                        return `
                        <tr>
                            <td>${u.user_id}</td>
                            <td>${u.username}</td>
                            <td>${u.email}</td>
                            <td>${roleHtml}</td>
                            <td>${pointsHtml}</td>
                            <td class="text-end">
                                ${canEdit ? `<button class="btn btn-sm btn-outline-warning me-1 role-save-btn" data-id="${u.user_id}">ROLE</button>` : ''}
                                <button class="btn btn-sm btn-outline-primary me-1 inv-view-btn" data-id="${u.user_id}" data-name="${u.username}">INV</button>
                                ${canDelete ? `<button class="btn btn-sm btn-outline-danger delete-user-btn" data-id="${u.user_id}">DEL</button>` : ''}
                            </td>
                        </tr>
                    `}).join('');
                    
                    // Attach event listeners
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

                    // NEW: Listener for Points Save Button
                    document.querySelectorAll('.points-save-btn').forEach(btn => {
                        btn.addEventListener('click', (e) => {
                            const uid = e.target.getAttribute('data-id');
                            const pointsInput = document.querySelector(`.points-input[data-id="${uid}"]`);
                            updateUserPoints(uid, pointsInput.value);
                        });
                    });

                } else {
                     tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger">ACCESS DENIED OR ERROR</td></tr>';
                }
            }, "GET", null, token);
        };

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

        const updateUserRole = (id, role) => {
            fetchMethod(`${currentUrl}/users/${id}/role`, (status, data) => {
                if (status === 200) {
                    alert("ROLE UPDATED SUCCESSFULLY.");
                    loadUsers(); 
                } else {
                    alert("ERROR: " + (data.message || "FAILED"));
                }
            }, "PUT", { role: role }, token);
        };

        // NEW: Function to call the API for Points
        const updateUserPoints = (id, points) => {
            fetchMethod(`${currentUrl}/users/${id}/points`, (status, data) => {
                if (status === 200) {
                    alert("POINTS UPDATED SUCCESSFULLY.");
                    loadUsers(); 
                } else {
                    alert("ERROR: " + (data.message || "FAILED"));
                }
            }, "PUT", { points: points }, token);
        };

        // --- UPDATED INVENTORY LOGIC (CENTERED) ---
        const viewInventory = (id, username) => {
            document.getElementById("inv-modal-title").innerText = `INVENTORY: ${username.toUpperCase()}`;
            const container = document.getElementById("admin-inventory-grid");
            container.innerHTML = "LOADING...";

            fetchMethod(`${currentUrl}/users/${id}/inventory`, (status, data) => {
                if (status === 200 && Array.isArray(data)) {
                    // Force the grid to center its columns
                    container.className = "row g-3 justify-content-center"; 

                    if (data.length === 0) {
                        container.innerHTML = `<p class="text-muted w-100 text-center">EMPTY INVENTORY</p>`;
                    } else {
                        // Render Inventory Items Centered
                        container.innerHTML = data.map(item => `
                            <div class="col-md-6"> 
                                <div class="border border-secondary p-3 text-center mb-2 h-100 d-flex flex-column align-items-center justify-content-center">
                                    <p class="text-white fw-bold mb-3">${item.name}</p>
                                    
                                    <div class="input-group input-group-sm mb-3" style="max-width: 250px;"> <span class="input-group-text bg-dark text-secondary border-secondary">QTY</span>
                                        <input type="number" 
                                               id="qty-${id}-${item.item_id}" 
                                               class="form-control bg-dark text-white text-center border-secondary" 
                                               value="${item.quantity}" 
                                               min="0">
                                        <button class="btn btn-success update-btn border-success" 
                                                data-uid="${id}" 
                                                data-iid="${item.item_id}">
                                            SAVE
                                        </button>
                                    </div>

                                    <button class="btn btn-sm btn-outline-danger w-100 del-item-btn mt-auto" 
                                            style="font-size:10px; max-width: 250px;" 
                                            data-uid="${id}" 
                                            data-iid="${item.item_id}">
                                        DELETE ITEM
                                    </button>
                                </div>
                            </div>
                        `).join('');
                        
                        // Attach Delete Listeners
                        document.querySelectorAll('.del-item-btn').forEach(btn => {
                            btn.addEventListener('click', (e) => {
                                removeItem(e.target.getAttribute('data-uid'), e.target.getAttribute('data-iid'));
                            });
                        });

                        // Attach Update Listeners
                        document.querySelectorAll('.update-btn').forEach(btn => {
                            btn.addEventListener('click', (e) => {
                                const uid = e.target.getAttribute('data-uid');
                                const iid = e.target.getAttribute('data-iid');
                                const newQty = document.getElementById(`qty-${uid}-${iid}`).value;
                                updateItemQty(uid, iid, newQty);
                            });
                        });
                    }
                    invModal.show();
                } else {
                    container.innerHTML = `<p class="text-danger text-center w-100">ERROR LOADING INVENTORY</p>`;
                    invModal.show();
                }
            }, "GET", null, token);
        };

        // --- UPDATE QUANTITY FUNCTION ---
        const updateItemQty = (userId, itemId, quantity) => {
            const data = { quantity: quantity };

            fetchMethod(`${currentUrl}/users/${userId}/inventory/${itemId}`, (status, response) => {
                if (status === 200) {
                    alert("QUANTITY UPDATED!");
                    // Refresh the modal to reflect changes
                    const title = document.getElementById("inv-modal-title").innerText.replace("INVENTORY: ", "");
                    viewInventory(userId, title);
                } else {
                    alert("Error: " + (response.message || "Update Failed"));
                }
            }, "PUT", data, token);
        };

        // --- REMOVE ITEM FUNCTION ---
        const removeItem = (userId, itemId) => {
            if(!confirm("REMOVE ITEM FROM USER INVENTORY?")) return;
            fetchMethod(`${currentUrl}/users/${userId}/inventory/${itemId}`, (status, data) => {
                if (status === 204 || status === 200) {
                    const title = document.getElementById("inv-modal-title").innerText.replace("INVENTORY: ", "");
                    viewInventory(userId, title); 
                } else {
                    alert("ERROR REMOVING ITEM");
                }
            }, "DELETE", null, token);
        };

        loadChallenges();
        loadUsers();
    }
});