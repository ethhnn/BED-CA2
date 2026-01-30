//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Forum Page Script
 * -----------------
 * Handles forum functionality:
 * - authentication guard
 * - loading discussion threads
 * - viewing a thread with replies
 * - posting new replies
 * - creating new threads
 *
 * Uses Bootstrap modals for discussion view and custom alerts.
 */

// Block access if user is not authenticated
document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");

    // Redirect if not logged in
    if (!token) {
        window.location.href = "loginUser.html";
        return;
    }

    // Track currently opened thread in modal
    let currentThreadId = null;

    // Cache commonly used DOM elements
    const threadsContainer = document.getElementById("threads-container");
    
    // Bootstrap discussion modal elements
    const discussionModalEl = document.getElementById('discussionModal');
    const discussionModal = new bootstrap.Modal(discussionModalEl);

    const modalTitle = document.getElementById("modal-thread-title");
    const modalMeta = document.getElementById("modal-thread-meta");
    const modalBody = document.getElementById("modal-thread-body");
    const replyInput = document.getElementById("modal-reply-input");
    const replyBtn = document.getElementById("modal-reply-btn");

    // ==========================
    // CUSTOM ALERT MODAL SYSTEM
    // ==========================

    // Injects a reusable alert modal into the DOM (only once)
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
            </div>`;
            document.body.insertAdjacentHTML('beforeend', html);
        }
    };
    injectModals();

    // Display alert message using custom modal
    const showAlert = (msg, title = "SYSTEM MESSAGE") => {
        document.getElementById('localAlertTitle').innerText = title.toUpperCase();
        document.getElementById('localAlertBody').innerText = msg.toUpperCase();
        new bootstrap.Modal(document.getElementById('localAlertModal')).show();
    };

    // Fetch and render all forum threads
    function loadThreads() {
        fetchMethod(`${currentUrl}/api/forum`, (status, data) => {
            if (status === 200 && Array.isArray(data)) {
                if(data.length === 0) {
                    threadsContainer.innerHTML = '<p class="text-white text-center w-100">NO THREADS FOUND. BE THE FIRST.</p>';
                    return;
                }
                threadsContainer.innerHTML = data.map(t => `
                    <div class="col-12">
                        <div class="profile-card p-3 d-flex flex-column hover-effect thread-card" 
                             data-id="${t.thread_id}" 
                             style="cursor:pointer; transition: 0.2s; overflow: hidden;">
                            
                            <div class="d-flex justify-content-between align-items-start mb-1">
                                <h5 class="text-cyber mb-0" style="word-break: break-word; white-space: normal; line-height: 1.4; margin-right: 10px;">
                                    ${t.title}
                                </h5>
                                <span class="badge bg-dark border border-secondary text-info flex-shrink-0" style="min-width: 80px;">
                                    ${t.reply_count} REPLIES
                                </span>
                            </div>
                            
                            <div class="d-flex justify-content-between align-items-end mt-2">
                                <span class="text-white small">
                                    POSTED BY: <span class="text-white">${t.username.toUpperCase()}</span> • ${new Date(t.created_at).toLocaleDateString()}
                                </span>
                                <button class="btn btn-sm btn-link text-info text-decoration-none p-0" style="font-size: 10px;">
                                    OPEN DISCUSSION >>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');

                document.querySelectorAll('.thread-card').forEach(card => {
                    card.addEventListener('click', function() {
                        const id = this.getAttribute('data-id');
                        openThread(id);
                    });
                });

            } else {
                threadsContainer.innerHTML = '<p class="text-danger text-center w-100">ERROR LOADING FORUM.</p>';
            }
        }, "GET");
    }

    // Open a discussion modal for a specific thread
    const openThread = (id) => {
        currentThreadId = id;
        
        // Reset modal state and show loading spinner
        modalTitle.innerText = "LOADING...";
        modalMeta.innerText = "";
        modalBody.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-info" role="status"></div></div>';
        replyInput.value = "";
        
        discussionModal.show();
        
        fetchMethod(`${currentUrl}/api/forum/${id}`, (status, data) => {
            if (status === 200) {
                renderDiscussion(data);
            } else {
                modalBody.innerHTML = '<p class="text-danger text-center">ERROR LOADING THREAD</p>';
            }
        }, "GET");
    };

    // Render thread content and all replies inside the modal
    function renderDiscussion(data) {
        // Enforce word break on the Modal Title
        modalTitle.style.wordBreak = "break-word";
        modalTitle.style.whiteSpace = "normal";
        modalTitle.innerText = data.title.toUpperCase();
        
        modalMeta.innerHTML = `HOST: <span class="text-white">${data.username.toUpperCase()}</span> | DATE: ${new Date(data.created_at).toLocaleString()}`;

        // Original post content
        let html = `
            <div class="mb-4 pb-3 border-bottom border-secondary" style="overflow-wrap: anywhere; word-break: break-word;">
                <p class="text-white lead" style="white-space: pre-wrap; font-size: 14px; margin-bottom: 0;">${data.content}</p>
            </div>
            <h6 class="text-cyber mb-3 small">TRANSMISSION LOGS:</h6>
        `;

        // Replies section
        if (data.replies && data.replies.length > 0) {
            html += `<div class="d-flex flex-column gap-3">`;
            html += data.replies.map(r => `
                <div class="p-3 border border-secondary bg-dark" style="border-radius: 4px; overflow-wrap: anywhere; word-break: break-word;">
                    <div class="d-flex justify-content-between mb-2">
                        <span class="text-info small fw-bold">${r.username.toUpperCase()}</span>
                        <span class="text-white small" style="font-size: 9px;">${new Date(r.created_at).toLocaleString()}</span>
                    </div>
                    <p class="mb-0 text-white small" style="white-space: pre-wrap;">${r.content}</p>
                </div>
            `).join('');
            html += `</div>`;
        } else {
            html += '<p class="text-white small fst-italic text-center">NO REPLIES YET. BE THE FIRST.</p>';
        }

        modalBody.innerHTML = html;
        
        // Auto-scroll to bottom
        setTimeout(() => {
            modalBody.scrollTop = modalBody.scrollHeight;
        }, 100);
    }

    // Handle reply submission for the current thread
    if (replyBtn) {
        replyBtn.addEventListener("click", () => {
            const content = replyInput.value.trim();
            
            if(!content) {
                showAlert("CANNOT SEND EMPTY TRANSMISSION", "INPUT ERROR");
                return;
            }

            // Disable button temporarily to prevent duplicate submissions
            replyBtn.disabled = true;
            replyBtn.innerText = "...";

            fetchMethod(`${currentUrl}/api/forum/${currentThreadId}/reply`, (status, data) => {
                replyBtn.disabled = false;
                replyBtn.innerText = "SEND";

                if (status === 201) {
                    replyInput.value = "";
                    
                    // Refresh the modal content
                    fetchMethod(`${currentUrl}/api/forum/${currentThreadId}`, (s, d) => {
                        if (s === 200) renderDiscussion(d);
                    }, "GET");
                    
                    // Also refresh the background list
                    loadThreads();
                } else {
                    showAlert("ERROR: " + (data.message || "REPLY FAILED"), "ERROR");
                }
            }, "POST", { content }, token);
        });
    }

    // Handle creation of a new forum thread
    const submitThreadBtn = document.getElementById("submit-thread-btn");
    if (submitThreadBtn) {
        submitThreadBtn.addEventListener("click", () => {
            const title = document.getElementById("new-thread-title").value;
            const content = document.getElementById("new-thread-content").value;

            if(!title || !content) {
                showAlert("PLEASE FILL ALL FIELDS", "INPUT ERROR");
                return;
            }

            fetchMethod(`${currentUrl}/api/forum`, (status, data) => {
                if (status === 201) {
                    location.reload();
                } else {
                    showAlert("ERROR: " + (data.message || "CREATE FAILED"), "ERROR");
                }
            }, "POST", { title, content }, token);
        });
    }

    // Initial forum load
    loadThreads();
});