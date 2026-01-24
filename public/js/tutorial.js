// public/js/tutorial.js

const runTutorial = () => {
    // 1. Definition of steps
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
            optional: true // Don't crash if button is hidden
        }
    ];

   let currentStepIndex = 0;

    // 2. Create UI Elements
    const overlay = document.createElement('div');
    overlay.className = 'tutorial-overlay';
    document.body.appendChild(overlay);

    const box = document.createElement('div');
    box.className = 'tutorial-box';
    document.body.appendChild(box);

    const showStep = (index) => {
        if (index >= steps.length) {
            endTutorial();
            return;
        }

        const step = steps[index];
        const targetEl = document.getElementById(step.target);

        // Skip optional steps if element doesn't exist/is hidden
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

        // Cleanup previous highlight
        document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));

        // Scroll logic
        if (step.scroll) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => positionHighlight(targetEl, step), 500);
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => positionHighlight(targetEl, step), 300);
        }
    };

    const positionHighlight = (targetEl, step) => {
        // --- DYNAMIC LAYER LOGIC ---
        // If the target is in the Navbar (which is Fixed z-2000), we lower the overlay 
        // so the Navbar sits ON TOP of the darkness.
        const navbar = targetEl.closest('.navbar');
        if (navbar) {
            overlay.style.zIndex = "1500"; // Below Navbar (2000)
        } else {
            overlay.style.zIndex = "9998"; // Standard High Z-Index for page items
        }

        // Highlight Target
        targetEl.classList.add('tutorial-highlight');
        overlay.classList.add('active');

        // Position Box
        const rect = targetEl.getBoundingClientRect();
        
        let top = rect.bottom + 15 + window.scrollY;
        let left = rect.left + (rect.width / 2) - (300 / 2) + window.scrollX;

        // Ensure box doesn't go off screen
        if (left < 10) left = 10;
        if (left + 320 > window.innerWidth) left = window.innerWidth - 320;

        // Content
        box.innerHTML = `
            <p>${step.text}</p>
            <button class="tutorial-next-btn">NEXT >></button>
        `;

        box.style.top = `${top}px`;
        box.style.left = `${left}px`;
        box.classList.add('active');

        // Attach Click Listener
        box.querySelector('.tutorial-next-btn').onclick = () => {
            currentStepIndex++;
            showStep(currentStepIndex);
        };
    };

    const endTutorial = () => {
        overlay.classList.remove('active');
        box.classList.remove('active');
        document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
        
        setTimeout(() => {
            overlay.remove();
            box.remove();
            localStorage.removeItem('needs_tutorial'); // Clear flag
        }, 500);
    };

    // Start
    setTimeout(() => {
        showStep(0);
    }, 1000);
};