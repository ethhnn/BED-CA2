//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Tutorial Script
 * ---------------
 * Runs a guided onboarding tutorial for new users on the index/landing page.
 *
 * - Highlights key navigation buttons and features step-by-step
 * - Auto-scrolls to elements when needed
 * - Uses an overlay + tooltip box UI
 * - Stores/removes a localStorage flag to prevent repeated tutorial runs
 */
const runTutorial = () => {
    // 1) Tutorial step definitions (each step points to an element by id)
    const steps = [
        {
            target: 'nav-dex',
            text: "CREATURE DATA: View all discovered species of Creatures"
        },
        {
            target: 'inventoryButton',
            text: "INVENTORY: Manage items to increase ur creature's satisfaction"
        },
        {
            target: 'profileButton',
            text: "IDENTIFICATION: View your stats, settings, and update your username and password. Plus evolve your creatures."
        },
        {
            target: 'nav-forum',
            text: "COMMUNICATIONS: Chat with other guardians and ask or share strategies."
        },
        {
            target: 'link-shop',
            text: "SUPPLY DEPOT: Spend your hard-earned points on snacks for your companions.",
            scroll: true
        },
        {
            target: 'link-challenges',
            text: "MISSIONS: Complete wellness tasks to earn Points (PTS).",
            scroll: true
        },
        {
            target: 'link-collection',
            text: "COMPANIONS: View your active creatures and switch between them.",
            scroll: true
        },
        {
            target: 'claimRewardBtn',
            text: "DAILY SUPPLY: If you rank in the Top 3, claim free rewards here!",
            scroll: true,
        }
    ];

    // Tracks which step is currently being shown
    let currentStepIndex = 0;

    // 2) Create and inject the overlay + tooltip box UI elements
    const overlay = document.createElement('div');
    overlay.className = 'tutorial-overlay';
    document.body.appendChild(overlay);

    const box = document.createElement('div');
    box.className = 'tutorial-box';
    document.body.appendChild(box);

    // Shows a specific tutorial step (or ends the tutorial if finished)
    const showStep = (index) => {
        // If we've shown all steps, close the tutorial
        if (index >= steps.length) {
            endTutorial();
            return;
        }

        const step = steps[index];
        const targetEl = document.getElementById(step.target);

        // If the target element doesn't exist or is hidden:
        // - skip only if the step is marked optional
        // - otherwise end the tutorial (prevents UI from breaking)
        if (!targetEl || targetEl.classList.contains('d-none')) {
            if(step.optional) {
                currentStepIndex++;
                showStep(currentStepIndex);
                return;
            } else {
                endTutorial(); 
                return;
            }
        }

        // Remove highlight from any previously highlighted element
        document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));

        // Scroll to the target element if needed, then position the tooltip box
        if (step.scroll) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => positionHighlight(targetEl, step), 500);
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => positionHighlight(targetEl, step), 300);
        }
    };

    // Highlights the target element and positions the tooltip box beside it
    const positionHighlight = (targetEl, step) => {
        // Adjust overlay layering:
        // Navbar is often fixed with a higher z-index, so we keep the overlay below it
        const navbar = targetEl.closest('.navbar');
        if (navbar) {
            overlay.style.zIndex = "1500"; // Below Navbar (2000)
        } else {
            overlay.style.zIndex = "9998"; // Standard High Z-Index for page items
        }

        // Highlight the target element and activate the overlay
        targetEl.classList.add('tutorial-highlight');
        overlay.classList.add('active');

        // Compute tooltip position relative to the target element
        const rect = targetEl.getBoundingClientRect();
        
        let top = rect.bottom + 15 + window.scrollY;
        let left = rect.left + (rect.width / 2) - (300 / 2) + window.scrollX;

        // Prevent the tooltip box from going off-screen
        if (left < 10) left = 10;
        if (left + 320 > window.innerWidth) left = window.innerWidth - 320;

        // Render tooltip content + Next button
        box.innerHTML = `
            <p>${step.text}</p>
            <button class="tutorial-next-btn">NEXT >></button>
        `;

        box.style.top = `${top}px`;
        box.style.left = `${left}px`;
        box.classList.add('active');

        // Move to the next step when the user clicks "NEXT"
        box.querySelector('.tutorial-next-btn').onclick = () => {
            currentStepIndex++;
            showStep(currentStepIndex);
        };
    };

    // Ends the tutorial and removes all injected UI + highlight classes
    const endTutorial = () => {
        overlay.classList.remove('active');
        box.classList.remove('active');
        // Remove highlight from any element
        document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
        
        // Remove overlay/box after fade-out and clear tutorial flag
        setTimeout(() => {
            overlay.remove();
            box.remove();
            localStorage.removeItem('needs_tutorial'); // Clear flag
        }, 500);
    };

    // Start tutorial (small delay so the page finishes rendering)
    setTimeout(() => {
        showStep(0);
    }, 1000);
};