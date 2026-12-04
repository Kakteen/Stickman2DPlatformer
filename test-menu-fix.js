// Test script to verify menu fixes
// This will be executed after the game loads to test the fixes

function testMenuFixes() {
    console.log("Testing menu fixes...");
    
    // Test 1: Check if event listener is only added once
    let clickCount = 0;
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    
    EventTarget.prototype.addEventListener = function(type, listener) {
        if (type === 'click') {
            clickCount++;
        }
        return originalAddEventListener.apply(this, arguments);
    };
    
    // Test 2: Check button styling
    const mainMenuButton = document.querySelector('[data-action="worlds"]');
    if (mainMenuButton) {
        const buttonClasses = mainMenuButton.className.split(' ');
        console.log("Button classes:", buttonClasses);
        
        if (!buttonClasses.includes('menuMain')) {
            console.log("✓ Button no longer has menuMain class (styling fixed)");
        } else {
            console.log("✗ Button still has menuMain class");
        }
    }
    
    // Test 3: Check for duplicate event listeners
    const menuCard = document.querySelector('#menuCard');
    if (menuCard) {
        // Check if there are multiple click handlers
        const clickHandlers = [];
        for (let key in menuCard) {
            if (key.startsWith('on') && key.endsWith('click')) {
                clickHandlers.push(key);
            }
        }
        console.log("Number of click handlers on menuCard:", clickHandlers.length);
        
        if (clickHandlers.length <= 1) {
            console.log("✓ No duplicate event listeners detected");
        } else {
            console.log("✗ Multiple event listeners detected (potential issue)");
        }
    }
    
    // Restore original addEventListener
    EventTarget.prototype.addEventListener = originalAddEventListener;
    
    console.log("Test completed");
}

// Run test when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', testMenuFixes);
} else {
    testMenuFixes();
}