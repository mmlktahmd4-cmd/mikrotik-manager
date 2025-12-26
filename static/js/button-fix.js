// Complete button fix using event delegation
// This handles ALL buttons including dynamically created ones

(function() {
    'use strict';
    
    console.log('🔧 Button fix script loaded');
    
    // Global event delegation for ALL buttons
    document.addEventListener('click', function(e) {
        let target = e.target;
        
        // Find button element (might be clicked on icon or text inside button)
        while (target && target.tagName !== 'BUTTON' && target.tagName !== 'BODY') {
            target = target.parentElement;
        }
        
        if (!target || target.tagName !== 'BUTTON') return;
        
        // Get onclick attribute
        const onclick = target.getAttribute('onclick');
        if (!onclick) return;
        
        // Prevent default and stop propagation
        e.preventDefault();
        e.stopPropagation();
        
        console.log('Button clicked:', onclick);
        
        // Parse onclick: functionName(param1, param2, ...)
        const match = onclick.match(/(\w+)\(([^)]*)\)/);
        if (!match) {
            console.error('Could not parse onclick:', onclick);
            return;
        }
        
        const funcName = match[1];
        const paramsStr = match[2];
        
        // Parse parameters
        let params = [];
        if (paramsStr && paramsStr.trim()) {
            params = paramsStr.split(',').map(p => {
                p = p.trim();
                // Remove quotes
                if ((p.startsWith('"') && p.endsWith('"')) || (p.startsWith("'") && p.endsWith("'"))) {
                    return p.slice(1, -1);
                }
                // Try number
                const num = Number(p);
                if (!isNaN(num) && p !== '') {
                    return num;
                }
                return p;
            });
        }
        
        // Call function
        if (window[funcName] && typeof window[funcName] === 'function') {
            console.log('Calling function:', funcName, 'with params:', params);
            try {
                window[funcName](...params);
            } catch (error) {
                console.error('Error calling function:', funcName, error);
                alert('خطأ في تنفيذ العملية: ' + error.message);
            }
        } else {
            console.error('❌ Function not found in window:', funcName);
            console.log('Available functions:', Object.keys(window).filter(k => typeof window[k] === 'function' && k.includes('Router')));
            alert('الدالة ' + funcName + ' غير متاحة. تحقق من Console للأخطاء.');
        }
    }, true); // Use capture phase
    
    console.log('✓ Global button event delegation active');
})();

