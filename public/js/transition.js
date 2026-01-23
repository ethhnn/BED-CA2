// public/js/transition.js

document.addEventListener("DOMContentLoaded", () => {
    // Apply to all links on the page
    const links = document.querySelectorAll('a');

    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            const target = this.getAttribute('target');

            // Logic to determine if we should animate:
            // 1. Must have an href
            // 2. Must not be a hash link (#section)
            // 3. Must not be opening in a new tab (_blank)
            // 4. Must not be a javascript: void call
            if (!href || href.startsWith('#') || target === '_blank' || href.includes('javascript')) {
                return;
            }

            // Stop immediate navigation
            e.preventDefault();

            // Add the fade-out CSS class to body
            document.body.classList.add('fade-out');

            // Wait 400ms (matches CSS transition) then go to the link
            setTimeout(() => {
                window.location.href = href;
            }, 400); 
        });
    });
});