// Emergency fix for buttons - Load this after dashboard.js
// This ensures all functions are available globally

(function() {
    'use strict';
    
    function fixButtons() {
        // Get all functions from the current scope
        const functions = {
            showAddRouterModal: typeof showAddRouterModal !== 'undefined' ? showAddRouterModal : null,
            deleteRouter: typeof deleteRouter !== 'undefined' ? deleteRouter : null,
            showAddHotspotUserModal: typeof showAddHotspotUserModal !== 'undefined' ? showAddHotspotUserModal : null,
            deleteHotspotUser: typeof deleteHotspotUser !== 'undefined' ? deleteHotspotUser : null,
            disableHotspotUser: typeof disableHotspotUser !== 'undefined' ? disableHotspotUser : null,
            enableHotspotUser: typeof enableHotspotUser !== 'undefined' ? enableHotspotUser : null,
            loadHotspotActive: typeof loadHotspotActive !== 'undefined' ? loadHotspotActive : null,
            showAddPPPoEModal: typeof showAddPPPoEModal !== 'undefined' ? showAddPPPoEModal : null,
            deletePPPoEAccount: typeof deletePPPoEAccount !== 'undefined' ? deletePPPoEAccount : null,
            disablePPPoEAccount: typeof disablePPPoEAccount !== 'undefined' ? disablePPPoEAccount : null,
            enablePPPoEAccount: typeof enablePPPoEAccount !== 'undefined' ? enablePPPoEAccount : null,
            loadPPPoEActive: typeof loadPPPoEActive !== 'undefined' ? loadPPPoEActive : null,
            showAddProfileModal: typeof showAddProfileModal !== 'undefined' ? showAddProfileModal : null,
            showUpdateProfileModal: typeof showUpdateProfileModal !== 'undefined' ? showUpdateProfileModal : null,
            deleteProfile: typeof deleteProfile !== 'undefined' ? deleteProfile : null,
            showQueueTab: typeof showQueueTab !== 'undefined' ? showQueueTab : null,
            executeTerminalCommand: typeof executeTerminalCommand !== 'undefined' ? executeTerminalCommand : null,
            handleTerminalKeyPress: typeof handleTerminalKeyPress !== 'undefined' ? handleTerminalKeyPress : null,
            closeModal: typeof closeModal !== 'undefined' ? closeModal : null,
            refreshCurrentSection: typeof refreshCurrentSection !== 'undefined' ? refreshCurrentSection : null
        };
        
        // Assign to window
        Object.keys(functions).forEach(key => {
            if (functions[key]) {
                window[key] = functions[key];
            }
        });
        
        console.log('✓ Button functions fixed and assigned to window');
    }
    
    // Try immediately
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fixButtons);
    } else {
        fixButtons();
    }
    
    // Also try after a delay
    setTimeout(fixButtons, 500);
    setTimeout(fixButtons, 1000);
})();

