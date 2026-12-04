// This script will be injected into the running game to test the menu
(function() {
    // Force re-render the menu
    if (typeof renderMenu === 'function') {
        console.log('Force re-rendering menu...');
        renderMenu('home');
        
        // Test button functionality
        setTimeout(() => {
            const btn = document.querySelector('[data-action="worlds"]');
            if (btn) {
                console.log('Button found, clicking...');
                btn.click();
            }
        }, 500);
    }
})();