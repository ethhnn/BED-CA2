//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Admin Dashboard Script
 * ----------------------
 * Handles all admin-side functionality:
 * - authentication guard
 * - challenge management (CRUD)
 * - user management (roles, points, deletion)
 * - inventory viewing and editing
 * - custom alert & confirm modals
 *
 * Requires a valid JWT token.
 */

// Block access if user is not authenticated
document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    let currentUser = null;

    // ==========================
    // CUSTOM ALERT / CONFIRM UI
    // ==========================
    // Injects reusable Bootstrap modals for alerts & confirmations
    const injectModals = () => {
        if (!document.getElementById('localAlertModal')) {
            const html = `
            <div class="modal fade" id="localAlertModal" tabindex="-1" style="z-index: 10000;">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content bg-dark border-3 border-secondary rounded-0">
                        <div class="modal-header border-bottom border-secondary">
                            <h5 class="modal-title text-cyber" id="localAlertTitle">SYSTEM MESSAGE</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body text-white text-center py-4" id="localAlertBody" style="font-family: 'Courier New', monospace;"></div>
                        <div class="modal-footer border-top border-secondary justify-content-center">
                            <button type="button" class="btn-pixel btn-blue" data-bs-dismiss="modal">ACKNOWLEDGE</button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal fade" id="localConfirmModal" tabindex="-1" style="z-index: 10001;">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content bg-dark border-3 border-danger rounded-0">
                        <div class="modal-header border-bottom border-danger">
                            <h5 class="modal-title text-danger" id="localConfirmTitle">CONFIRM ACTION</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body text-white text-center py-4" id="localConfirmBody" style="font-family: 'Courier New', monospace;"></div>
                        <div class="modal-footer border-top border-danger justify-content-center">
                            <button type="button" class="btn-pixel btn-secondary me-3" data-bs-dismiss="modal">CANCEL</button>
                            <button type="button" class="btn-pixel btn-red" id="localConfirmYesBtn">PROCEED</button>
                        </div>
                    </div>
                </div>
            </div>`;
            document.body.insertAdjacentHTML('beforeend', html);
        }
    };
    injectModals();

    // Show system alert modal
    const showAlert = (msg, title = "SYSTEM MESSAGE") => {
        document.getElementById('localAlertTitle').innerText = title.toUpperCase();
        document.getElementById('localAlertBody').innerText = msg.toUpperCase();
        new bootstrap.Modal(document.getElementById('localAlertModal')).show();
    };

    // Show confirmation modal with callback on approval
    const showConfirm = (msg, onConfirm) => {
        document.getElementById('localConfirmBody').innerText = msg.toUpperCase();
        const yesBtn = document.getElementById('localConfirmYesBtn');
        const newBtn = yesBtn.cloneNode(true);
        yesBtn.parentNode.replaceChild(newBtn, yesBtn);
        const modal = new bootstrap.Modal(document.getElementById('localConfirmModal'));
        modal.show();
        newBtn.addEventListener('click', () => {
            modal.hide();
            if (onConfirm) onConfirm();
        });
    };

    // Fetch current logged-in user info (used for role-based access)
    fetchMethod(`${currentUrl}/auth/me`, (status, data) => {
        if (status === 200) {
            currentUser = data.user ? data.user : data;
            initAdminPage();
        } else {
            console.error("Could not fetch current user info");
            window.location.href = "loginUser.html";
        }
    }, "GET", null, token);

    // Initialize admin dashboard after successful authentication
    function initAdminPage() {
        // --- TABS ---
        const tabButtons = document.querySelectorAll('.tab-btn');
        const sections = document.querySelectorAll('.admin-section');

        tabButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                tabButtons.forEach(b => b.classList.remove('active'));
                sections.forEach(s => s.classList.remove('active'));
                this.classList.add('active');
                const targetSection = document.getElementById(`${this.getAttribute('data-tab')}-section`);
                if (targetSection) targetSection.classList.add('active');
            });
        });

        // --- MODALS ---
        const editModalEl = document.getElementById('editChallengeModal');
        const editModal = new bootstrap.Modal(editModalEl);
        const invModalEl = document.getElementById('inventoryModal');
        const invModal = new bootstrap.Modal(invModalEl);

        const showWarning = (cardId, textId, message) => {
            const warningCard = document.getElementById(cardId);
            const warningText = document.getElementById(textId);
            if (warningCard && warningText) {
                warningText.innerText = message;
                warningCard.classList.remove("d-none");
                setTimeout(() => warningCard.classList.add("d-none"), 5000);
            } else {
                showAlert(message);
            }
        };

        // ==========================
        // CHALLENGE MANAGEMENT
        // ==========================
        // Fetch and render all wellness challenges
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

        // Create a new challenge
        const createForm = document.getElementById("create-challenge-form");
        if (createForm) {
            createForm.addEventListener("submit", function(e) {
                e.preventDefault();
                const descInput = document.getElementById("new-challenge-desc");
                const ptsInput = document.getElementById("new-challenge-points");
                const desc = descInput.value.trim();
                const pts = ptsInput.value.trim();

                if (!desc || !pts) {
                    showWarning("warningCard", "warningText", "MISSING DESCRIPTION OR POINTS");
                    return;
                }

                fetchMethod(`${currentUrl}/challenges`, (status, data) => {
                    if (status === 201) {
                        showAlert("CHALLENGE CREATED SUCCESSFULLY", "SUCCESS");
                        createForm.reset();
                        document.getElementById("warningCard").classList.add("d-none");
                        loadChallenges();
                    } else {
                        showWarning("warningCard", "warningText", "ERROR: " + (data.message || "UNAUTHORIZED"));
                    }
                }, "POST", { description: desc, points: pts }, token);
            });
        }

        // Delete challenge with confirmation
        const deleteChallenge = (id) => {
            showConfirm("DELETE THIS CHALLENGE PERMANENTLY?", () => {
                fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
                    if (status === 204 || status === 200) loadChallenges();
                    else showAlert("ERROR: " + (data.message || "COULD NOT DELETE"), "ERROR");
                }, "DELETE", null, token);
            });
        };

        // Open edit modal for selected challenge
        const openEditModal = (id) => {
            document.getElementById("editWarningCard").classList.add("d-none");
            fetchMethod(`${currentUrl}/challenges/admin/${id}`, (status, data) => {
                if (status === 200 && Array.isArray(data) && data.length > 0) {
                    const item = data[0]; 
                    document.getElementById("edit-id").value = id;
                    document.getElementById("edit-desc").value = item.description || ""; 
                    document.getElementById("edit-points").value = item.points || 0;
                    editModal.show();
                } else {
                    showAlert("ERROR FETCHING DETAILS OR ID NOT FOUND.", "ERROR");
                }
            }, "GET", null, token);
        };

        const saveBtn = document.getElementById("save-challenge-btn");
        if (saveBtn) {
            saveBtn.addEventListener("click", () => {
                const id = document.getElementById("edit-id").value;
                const desc = document.getElementById("edit-desc").value.trim();
                const pts = document.getElementById("edit-points").value.trim();

                if (!desc || !pts) {
                    showWarning("editWarningCard", "editWarningText", "FIELDS CANNOT BE EMPTY");
                    return;
                }

                fetchMethod(`${currentUrl}/challenges/${id}`, (status, data) => {
                    if (status === 200) {
                        showAlert("UPDATE SUCCESSFUL", "SUCCESS");
                        editModal.hide();
                        loadChallenges();
                    } else {
                        showWarning("editWarningCard", "editWarningText", "ERROR: " + (data.message || "UPDATE FAILED"));
                    }
                }, "PUT", { description: desc, points: pts }, token);
            });
        }

        // ==========================
        // USER MANAGEMENT (ADMIN)
        // ==========================
        // Fetch and display all users with role-based controls
        const loadUsers = () => {
            const tbody = document.getElementById("user-list-body");
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">LOADING USERS...</td></tr>';

            fetchMethod(`${currentUrl}/users`, (status, data) => {
                if (status === 200 && Array.isArray(data)) {
                    
                    const myRole = currentUser.role;
                    const myId = currentUser.user_id;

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
                        
                        // --- ROLE COLUMN ---
                        let roleHtml = '';
                        if (canEdit) {
                            roleHtml = `
                                <div class="input-group input-group-sm" style="min-width: 130px;">
                                    <select class="form-select bg-dark text-white border-secondary role-select" data-id="${u.user_id}">
                                        <option value="user" ${u.role === 'user' ? 'selected' : ''}>USER</option>
                                        <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>ADMIN</option>
                                        ${myRole === 'rootadmin' ? `<option value="rootadmin" ${u.role === 'rootadmin' ? 'selected' : ''}>ROOT</option>` : ''}
                                    </select>
                                    <button class="btn btn-outline-warning role-save-btn" data-id="${u.user_id}">✓</button>
                                </div>
                            `;
                        } else {
                            const badgeColor = u.role === 'rootadmin' ? 'bg-danger' : (u.role === 'admin' ? 'bg-warning text-dark' : 'bg-secondary');
                            roleHtml = `<span class="badge ${badgeColor}">${u.role.toUpperCase()}</span>`;
                        }

                        // --- POINTS COLUMN ---
                        let pointsHtml = `<span class="text-cyber">${u.points}</span>`;
                        if (canEdit) {
                            pointsHtml = `
                                <div class="input-group input-group-sm" style="min-width: 120px;">
                                    <input type="number" class="form-control bg-dark text-white border-secondary text-end points-input" data-id="${u.user_id}" value="${u.points}">
                                    <button class="btn btn-outline-success points-save-btn" data-id="${u.user_id}">✓</button>
                                </div>
                            `;
                        }

                        // --- ACTIONS COLUMN (FIXED: FLEXBOX SIDE-BY-SIDE) ---
                        return `
                        <tr>
                            <td>${u.user_id}</td>
                            <td>${u.username}</td>
                            <td>${u.email}</td>
                            <td>${roleHtml}</td>
                            <td>${pointsHtml}</td>
                            <td>
                                <div class="d-flex justify-content-end gap-2">
                                    <button class="btn btn-sm btn-outline-primary inv-view-btn" data-id="${u.user_id}" data-name="${u.username}">INV</button>
                                    ${canDelete ? `<button class="btn btn-sm btn-outline-danger delete-user-btn" data-id="${u.user_id}">DEL</button>` : ''}
                                </div>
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

        // Permanently delete a user (admin/rootadmin only)
        const deleteUser = (id) => {
            showConfirm("WARNING: DELETE USER PERMANENTLY? THIS CANNOT BE UNDONE.", () => {
                fetchMethod(`${currentUrl}/users/${id}`, (status, data) => {
                    if (status === 204 || status === 200) {
                        showAlert("USER DELETED.", "ADMIN CONSOLE");
                        loadUsers();
                    } else {
                        showAlert("ERROR: " + (data.message || "FAILED"), "ERROR");
                    }
                }, "DELETE", null, token);
            });
        };

        // Update user role (admin/rootadmin only)
        const updateUserRole = (id, role) => {
            fetchMethod(`${currentUrl}/users/${id}/role`, (status, data) => {
                if (status === 200) {
                    showAlert("ROLE UPDATED SUCCESSFULLY.", "ADMIN CONSOLE");
                    loadUsers(); 
                } else {
                    showAlert("ERROR: " + (data.message || "FAILED"), "ERROR");
                }
            }, "PUT", { role: role }, token);
        };

        // Update user points manually
        const updateUserPoints = (id, points) => {
            fetchMethod(`${currentUrl}/users/${id}/points`, (status, data) => {
                if (status === 200) {
                    showAlert("POINTS UPDATED SUCCESSFULLY.", "ADMIN CONSOLE");
                    loadUsers(); 
                } else {
                    showAlert("ERROR: " + (data.message || "FAILED"), "ERROR");
                }
            }, "PUT", { points: points }, token);
        };

        // ==========================
        // INVENTORY MANAGEMENT
        // ==========================
        // View and manage a user's inventory
        const viewInventory = (id, username) => {
            document.getElementById("inv-modal-title").innerText = `INVENTORY: ${username.toUpperCase()}`;
            const container = document.getElementById("admin-inventory-grid");
            container.innerHTML = "LOADING...";

            fetchMethod(`${currentUrl}/users/${id}/inventory`, (status, data) => {
                if (status === 200 && Array.isArray(data)) {
                    container.className = "row g-3 justify-content-center"; 

                    if (data.length === 0) {
                        container.innerHTML = `<p class="text-muted w-100 text-center">EMPTY INVENTORY</p>`;
                    } else {
                        container.innerHTML = data.map(item => `
                            <div class="col-md-6"> 
                                <div class="border border-secondary p-3 text-center mb-2 h-100 d-flex flex-column align-items-center justify-content-center">
                                    <p class="text-white fw-bold mb-3">${item.name}</p>
                                    <div class="input-group input-group-sm mb-3" style="max-width: 250px;"> <span class="input-group-text bg-dark text-secondary border-secondary">QTY</span>
                                        <input type="number" id="qty-${id}-${item.item_id}" class="form-control bg-dark text-white text-center border-secondary" value="${item.quantity}" min="0">
                                        <button class="btn btn-success update-btn border-success" data-uid="${id}" data-iid="${item.item_id}">SAVE</button>
                                    </div>
                                    <button class="btn btn-sm btn-outline-danger w-100 del-item-btn mt-auto" style="font-size:10px; max-width: 250px;" data-uid="${id}" data-iid="${item.item_id}">DELETE ITEM</button>
                                </div>
                            </div>
                        `).join('');
                        
                        document.querySelectorAll('.del-item-btn').forEach(btn => {
                            btn.addEventListener('click', (e) => {
                                removeItem(e.target.getAttribute('data-uid'), e.target.getAttribute('data-iid'));
                            });
                        });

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

        // Update quantity of a specific inventory item
        const updateItemQty = (userId, itemId, quantity) => {
            const data = { quantity: quantity };
            fetchMethod(`${currentUrl}/users/${userId}/inventory/${itemId}`, (status, response) => {
                if (status === 200) {
                    showAlert("QUANTITY UPDATED!", "SUCCESS");
                    const title = document.getElementById("inv-modal-title").innerText.replace("INVENTORY: ", "");
                    viewInventory(userId, title);
                } else {
                    showAlert("Error: " + (response.message || "Update Failed"), "ERROR");
                }
            }, "PUT", data, token);
        };

        // Remove item from user's inventory
        const removeItem = (userId, itemId) => {
            showConfirm("REMOVE ITEM FROM USER INVENTORY?", () => {
                fetchMethod(`${currentUrl}/users/${userId}/inventory/${itemId}`, (status, data) => {
                    if (status === 204 || status === 200) {
                        const title = document.getElementById("inv-modal-title").innerText.replace("INVENTORY: ", "");
                        viewInventory(userId, title); 
                    } else {
                        showAlert("ERROR REMOVING ITEM", "ERROR");
                    }
                }, "DELETE", null, token);
            });
        };

        // Initial data load
        loadChallenges();
        loadUsers();
    }
});