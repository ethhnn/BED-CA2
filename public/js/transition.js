//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
/**
 * Page Transition Script
 * ----------------------
 * Adds a smooth fade-out transition when navigating
 * between internal pages.
 *
 * - Intercepts anchor (<a>) link clicks
 * - Skips external, hash, new-tab, and javascript links
 * - Applies a CSS fade-out class before navigation
 */
document.addEventListener("DOMContentLoaded", () => {
    // Select all anchor links on the page
    const links = document.querySelectorAll('a');

    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            const target = this.getAttribute('target');

            // Determine whether the link should be animated:
            // - must have a valid href
            // - must not be a hash anchor (#section)
            // - must not open in a new tab
            // - must not be a javascript: call
            if (!href || href.startsWith('#') || target === '_blank' || href.includes('javascript')) {
                return;
            }

            // Prevent immediate navigation
            e.preventDefault();

            // Apply fade-out animation class to the page
            document.body.classList.add('fade-out');

            // Navigate after CSS transition completes
            setTimeout(() => {
                window.location.href = href;
            }, 400); // Duration matches CSS transition timing
        });
    });
});