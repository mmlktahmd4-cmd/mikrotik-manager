// Global variables
let currentRouterId = null;
let currentSection = 'overview';
let routers = [];

// Initialize dashboard
let overviewUpdateInterval = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM Content Loaded - Initializing...');
    
    // Setup navigation FIRST (most important)
    setupNavigation();
    
    // Setup buttons
    setupButtonListeners();
    
    // Then load data
    loadRouters();
    loadOverview();
    
    // Start auto-refresh for overview (every 200ms = 0.2 seconds)
    startOverviewAutoRefresh();
    
    // Retry setup after delays
    setTimeout(() => {
        setupNavigation();
        setupButtonListeners();
    }, 100);
    
    setTimeout(() => {
        setupNavigation();
    }, 300);
    
    console.log('✅ Initialization complete');
});

// Setup all button event listeners - DIRECT and SIMPLE
function setupButtonListeners() {
    console.log('🔧 Setting up button listeners...');
    
    // Refresh button
    const btnRefresh = document.getElementById('btnRefresh');
    if (btnRefresh) {
        btnRefresh.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            refreshCurrentSection();
        };
        console.log('✅ Refresh button setup');
    }
    
    // Add Router button
    const btnAddRouter = document.getElementById('btnAddRouter');
    if (btnAddRouter) {
        btnAddRouter.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            showAddRouterModal();
        };
        console.log('✅ Add Router button setup');
    }
    
    // Hotspot buttons
    const btnHotspotActive = document.getElementById('btnHotspotActive');
    if (btnHotspotActive) {
        btnHotspotActive.onclick = function(e) {
            e.preventDefault();
            loadHotspotActive();
        };
    }
    
    const btnAddHotspot = document.getElementById('btnAddHotspot');
    if (btnAddHotspot) {
        btnAddHotspot.onclick = function(e) {
            e.preventDefault();
            showAddHotspotUserModal();
        };
    }
    
    // PPPoE buttons
    const btnPPPoEActive = document.getElementById('btnPPPoEActive');
    if (btnPPPoEActive) {
        btnPPPoEActive.onclick = function(e) {
            e.preventDefault();
            loadPPPoEActive();
        };
    }
    
    const btnAddPPPoE = document.getElementById('btnAddPPPoE');
    if (btnAddPPPoE) {
        btnAddPPPoE.onclick = function(e) {
            e.preventDefault();
            showAddPPPoEModal();
        };
    }
    
    // Profile button
    const btnAddProfile = document.getElementById('btnAddProfile');
    if (btnAddProfile) {
        btnAddProfile.onclick = function(e) {
            e.preventDefault();
            showAddProfileModal();
        };
    }
    
    // Queue tabs
    const btnQueueSimple = document.getElementById('btnQueueSimple');
    if (btnQueueSimple) {
        btnQueueSimple.onclick = function(e) {
            e.preventDefault();
            showQueueTab('simple');
        };
    }
    
    const btnQueueTree = document.getElementById('btnQueueTree');
    if (btnQueueTree) {
        btnQueueTree.onclick = function(e) {
            e.preventDefault();
            showQueueTab('tree');
        };
    }
    
    // Terminal button
    const btnExecuteTerminal = document.getElementById('btnExecuteTerminal');
    if (btnExecuteTerminal) {
        btnExecuteTerminal.onclick = function(e) {
            e.preventDefault();
            executeTerminalCommand();
        };
    }
    
    // Modal close
    const btnCloseModal = document.getElementById('btnCloseModal');
    if (btnCloseModal) {
        btnCloseModal.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeModal();
        };
    }
    
    // Modal overlay
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.onclick = function(e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        };
    }
    
    console.log('✅ All button listeners setup complete');
}

// Start auto-refresh for overview
function startOverviewAutoRefresh() {
    if (overviewUpdateInterval) {
        clearInterval(overviewUpdateInterval);
    }
    overviewUpdateInterval = setInterval(() => {
        if (currentSection === 'overview') {
            loadOverview();
        }
    }, 200); // Update every 0.2 seconds (200ms)
}

// Stop auto-refresh
function stopOverviewAutoRefresh() {
    if (overviewUpdateInterval) {
        clearInterval(overviewUpdateInterval);
        overviewUpdateInterval = null;
    }
}

// Navigation setup - FIXED
function setupNavigation() {
    console.log('🔧 Setting up navigation...');
    const navItems = document.querySelectorAll('.nav-item');
    console.log(`Found ${navItems.length} navigation items`);
    
    navItems.forEach((item, index) => {
        const section = item.getAttribute('data-section');
        console.log(`Setting up nav item ${index + 1}: ${section}`);
        
        // Remove any existing listeners
        const newItem = item.cloneNode(true);
        item.parentNode.replaceChild(newItem, item);
        
        // Add click listener
        newItem.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log(`Navigation clicked: ${section}`);
            showSection(section);
        });
        
        // Also use onclick as backup
        newItem.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log(`Navigation onclick: ${section}`);
            showSection(section);
        };
    });
    
    console.log('✅ Navigation setup complete');
}

// Show section - FIXED
function showSection(sectionName) {
    console.log(`📂 Showing section: ${sectionName}`);
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const section = document.getElementById(sectionName);
    if (section) {
        section.classList.add('active');
        console.log(`✅ Section ${sectionName} shown`);
    } else {
        console.error(`❌ Section ${sectionName} not found!`);
    }
    
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionName) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    const titles = {
        'overview': 'نظرة عامة',
        'routers': 'إدارة الراوترات',
        'hotspot': 'إدارة Hotspot',
        'pppoe': 'إدارة PPPoE',
        'profiles': 'إدارة Profiles',
        'queues': 'إدارة Queues',
        'traffic': 'مراقبة الترافيك',
        'terminal': 'Terminal',
        'logs': 'سجل العمليات'
    };
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        pageTitle.textContent = titles[sectionName] || 'لوحة التحكم';
    }
    
    currentSection = sectionName;
    
    // Load section data
    if (sectionName === 'overview') {
        loadOverview();
        startOverviewAutoRefresh();
    } else {
        stopOverviewAutoRefresh();
        if (sectionName === 'routers') {
        loadRoutersTable();
    } else if (sectionName === 'hotspot') {
        if (currentRouterId) loadHotspotUsers();
    } else if (sectionName === 'pppoe') {
        if (currentRouterId) loadPPPoEAccounts();
    } else if (sectionName === 'profiles') {
        if (currentRouterId) loadProfiles();
    } else if (sectionName === 'queues') {
        if (currentRouterId) loadSimpleQueues();
    } else if (sectionName === 'traffic') {
        if (currentRouterId) loadTraffic();
        setInterval(() => {
            if (currentSection === 'traffic' && currentRouterId) {
                loadTraffic();
            }
        }, 5000);
    } else if (sectionName === 'logs') {
        loadLogs();
    }
}

// Load routers
async function loadRouters() {
    try {
        const response = await fetch('/api/routers');
        if (response.ok) {
            routers = await response.json();
            updateRouterSelector();
            updateLogRouterFilter();
            document.getElementById('totalRouters').textContent = routers.length;
        }
    } catch (error) {
        console.error('Error loading routers:', error);
    }
}

// Update router selector
function updateRouterSelector() {
    const selector = document.getElementById('routerSelector');
    selector.innerHTML = '<option value="">اختر راوتر</option>';
    routers.forEach(router => {
        const option = document.createElement('option');
        option.value = router.id;
        option.textContent = `${router.name} (${router.ip_address})`;
        selector.appendChild(option);
    });
    
    selector.addEventListener('change', function() {
        currentRouterId = this.value ? parseInt(this.value) : null;
        if (currentSection === 'hotspot' && currentRouterId) {
            loadHotspotUsers();
        } else if (currentSection === 'pppoe' && currentRouterId) {
            loadPPPoEAccounts();
        } else if (currentSection === 'profiles' && currentRouterId) {
            loadProfiles();
        } else if (currentSection === 'queues' && currentRouterId) {
            loadSimpleQueues();
        } else if (currentSection === 'traffic' && currentRouterId) {
            loadTraffic();
        }
    });
}

function updateLogRouterFilter() {
    const selector = document.getElementById('logRouterFilter');
    selector.innerHTML = '<option value="">جميع الراوترات</option>';
    routers.forEach(router => {
        const option = document.createElement('option');
        option.value = router.id;
        option.textContent = `${router.name} (${router.ip_address})`;
        selector.appendChild(option);
    });
}


function createRouterStatusCard(router, status, hotspotCount = 0, pppoeCount = 0, trafficRx = 0, trafficTx = 0) {
    const card = document.createElement('div');
    card.className = 'router-status-card';
    card.id = `router-card-${router.id}`;
    
    const isOnline = !status.error;
    const statusIndicator = isOnline ? 'online' : 'offline';
    const statusText = isOnline ? 'متصل' : 'غير متصل';
    
    // Calculate traffic total
    const totalTraffic = trafficRx + trafficTx;
    
    card.innerHTML = `
        <div class="router-card-header">
            <h3>
                <span class="status-indicator ${statusIndicator}"></span>
                ${router.name}
            </h3>
            <span class="router-status-text ${statusIndicator}">${statusText}</span>
        </div>
        <div class="router-card-body">
            <div class="status-row">
                <div class="status-item">
                    <span class="status-label"><i class="fas fa-microchip"></i> CPU:</span>
                    <span class="status-value">${isOnline ? status.cpu + '%' : 'N/A'}</span>
                </div>
                <div class="status-item">
                    <span class="status-label"><i class="fas fa-memory"></i> RAM:</span>
                    <span class="status-value">${isOnline ? status.ram_percent + '%' : 'N/A'}</span>
                </div>
            </div>
            <div class="status-row">
                <div class="status-item">
                    <span class="status-label"><i class="fas fa-clock"></i> Uptime:</span>
                    <span class="status-value">${isOnline ? status.uptime : 'Offline'}</span>
                </div>
                <div class="status-item">
                    <span class="status-label"><i class="fas fa-network-wired"></i> Interfaces:</span>
                    <span class="status-value">${isOnline ? status.interfaces.length : '0'}</span>
                </div>
            </div>
            <div class="status-row">
                <div class="status-item">
                    <span class="status-label"><i class="fas fa-wifi"></i> Hotspot Active:</span>
                    <span class="status-value" style="color: #2196f3;">${hotspotCount}</span>
                </div>
                <div class="status-item">
                    <span class="status-label"><i class="fas fa-ethernet"></i> PPPoE Active:</span>
                    <span class="status-value" style="color: #4caf50;">${pppoeCount}</span>
                </div>
            </div>
            <div class="status-row">
                <div class="status-item full-width">
                    <span class="status-label"><i class="fas fa-chart-line"></i> Traffic:</span>
                    <span class="status-value">RX: ${formatBytes(trafficRx)} | TX: ${formatBytes(trafficTx)}</span>
                </div>
            </div>
            <div class="status-row">
                <div class="status-item full-width">
                    <span class="status-label"><i class="fas fa-server"></i> IP:</span>
                    <span class="status-value" style="font-family: monospace;">${router.ip_address}:${router.port}</span>
                </div>
            </div>
        </div>
        <div class="router-card-footer">
            <small style="color: #999;">آخر تحديث: ${new Date().toLocaleTimeString('ar-SA')}</small>
        </div>
    `;
    
    return card;
}

function updateOverview() {
    if (currentSection === 'overview') {
        loadOverview();
    }
}

// Load overview with real-time data from SSH
async function loadOverview() {
    await loadRouters();
    const routerStatusGrid = document.getElementById('routerStatusGrid');
    
    if (!routerStatusGrid) return;
    
    // Don't clear if already loading to avoid flickering
    if (routerStatusGrid.dataset.loading === 'true') {
        return;
    }
    
    routerStatusGrid.dataset.loading = 'true';
    
    let totalHotspot = 0;
    let totalPPPoE = 0;
    let totalTraffic = 0;
    
    // Load all routers in parallel for better performance
    const routerPromises = routers.map(async (router) => {
        try {
            // Get router status (real data from SSH)
            const statusResponse = await fetch(`/api/routers/${router.id}/status`);
            if (statusResponse.ok) {
                const status = await statusResponse.json();
                
                // Get active counts
                let hotspotCount = 0;
                let pppoeCount = 0;
                
                try {
                    const hotspotResponse = await fetch(`/api/routers/${router.id}/hotspot/active`);
                    if (hotspotResponse.ok) {
                        const active = await hotspotResponse.json();
                        hotspotCount = active.length || 0;
                    }
                } catch (e) {}
                
                try {
                    const pppoeResponse = await fetch(`/api/routers/${router.id}/pppoe/active`);
                    if (pppoeResponse.ok) {
                        const active = await pppoeResponse.json();
                        pppoeCount = active.length || 0;
                    }
                } catch (e) {}
                
                // Get traffic
                let trafficRx = 0;
                let trafficTx = 0;
                try {
                    const trafficResponse = await fetch(`/api/routers/${router.id}/traffic`);
                    if (trafficResponse.ok) {
                        const traffic = await trafficResponse.json();
                        trafficRx = traffic.total_rx || 0;
                        trafficTx = traffic.total_tx || 0;
                    }
                } catch (e) {}
                
                return {
                    router: router,
                    status: status,
                    hotspotCount: hotspotCount,
                    pppoeCount: pppoeCount,
                    trafficRx: trafficRx,
                    trafficTx: trafficTx
                };
            }
        } catch (error) {
            console.error(`Error loading status for router ${router.id}:`, error);
            return {
                router: router,
                status: { error: true },
                hotspotCount: 0,
                pppoeCount: 0,
                trafficRx: 0,
                trafficTx: 0
            };
        }
    });
    
    const routerData = await Promise.all(routerPromises);
    
    // Clear and rebuild grid
    routerStatusGrid.innerHTML = '';
    
    routerData.forEach(data => {
        totalHotspot += data.hotspotCount;
        totalPPPoE += data.pppoeCount;
        totalTraffic += (data.trafficRx + data.trafficTx);
        
        const card = createRouterStatusCard(data.router, data.status, data.hotspotCount, data.pppoeCount, data.trafficRx, data.trafficTx);
        routerStatusGrid.appendChild(card);
    });
    
    // Update totals
    document.getElementById('activeHotspot').textContent = totalHotspot;
    document.getElementById('activePPPoE').textContent = totalPPPoE;
    document.getElementById('totalTraffic').textContent = formatBytes(totalTraffic);
    
    routerStatusGrid.dataset.loading = 'false';
}

// Routers management
async function loadRoutersTable() {
    await loadRouters();
    const tbody = document.getElementById('routersTableBody');
    tbody.innerHTML = '';
    
    routers.forEach(router => {
        const row = document.createElement('tr');
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-danger';
        deleteBtn.textContent = 'حذف';
        deleteBtn.addEventListener('click', function() {
            deleteRouter(router.id);
        });
        
        row.innerHTML = `
            <td>${router.name}</td>
            <td>${router.ip_address}</td>
            <td>${router.port}</td>
            <td>${router.username}</td>
            <td>${router.description || '-'}</td>
            <td>${router.is_active ? '<span style="color: green;">نشط</span>' : '<span style="color: red;">غير نشط</span>'}</td>
            <td></td>
        `;
        const actionCell = row.querySelector('td:last-child');
        actionCell.appendChild(deleteBtn);
        tbody.appendChild(row);
    });
}

function showAddRouterModal() {
    const modal = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = 'إضافة راوتر MikroTik جديد';
    document.getElementById('modalBody').innerHTML = `
        <div style="background: #e3f2fd; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-right: 4px solid #2196f3;">
            <strong><i class="fas fa-info-circle"></i> معلومات الاتصال:</strong>
            <p style="margin: 5px 0 0 0; font-size: 13px; color: #555;">أدخل معلومات الاتصال بالراوتر MikroTik عبر SSH</p>
        </div>
        <form id="addRouterForm">
            <div class="form-group">
                <label><i class="fas fa-tag"></i> اسم الراوتر <span style="color: red;">*</span></label>
                <input type="text" name="name" placeholder="مثال: Router-1 أو Main-Router" required>
                <small style="color: #666; font-size: 12px;">اسم مميز للراوتر للتعريف به</small>
            </div>
            <div class="form-group">
                <label><i class="fas fa-network-wired"></i> IP Address <span style="color: red;">*</span></label>
                <input type="text" name="ip_address" placeholder="مثال: 192.168.1.1 أو 10.0.0.1" required pattern="^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$">
                <small style="color: #666; font-size: 12px;">عنوان IP الخاص بالراوتر MikroTik</small>
            </div>
            <div class="form-group">
                <label><i class="fas fa-plug"></i> Port SSH <span style="color: red;">*</span></label>
                <input type="number" name="port" value="22" min="1" max="65535" required>
                <small style="color: #666; font-size: 12px;">منفذ SSH (الافتراضي: 22)</small>
            </div>
            <div class="form-group">
                <label><i class="fas fa-user"></i> Username <span style="color: red;">*</span></label>
                <input type="text" name="username" placeholder="مثال: admin" required>
                <small style="color: #666; font-size: 12px;">اسم المستخدم للاتصال بالراوتر</small>
            </div>
            <div class="form-group">
                <label><i class="fas fa-lock"></i> Password <span style="color: red;">*</span></label>
                <input type="password" name="password" placeholder="كلمة مرور المستخدم" required>
                <small style="color: #666; font-size: 12px;">كلمة مرور المستخدم (يتم تشفيرها)</small>
            </div>
            <div class="form-group">
                <label><i class="fas fa-comment"></i> الوصف (اختياري)</label>
                <input type="text" name="description" placeholder="مثال: الراوتر الرئيسي - فرع الشمال">
                <small style="color: #666; font-size: 12px;">وصف إضافي للراوتر</small>
            </div>
            <div style="background: #fff3cd; padding: 12px; border-radius: 8px; margin-bottom: 15px; border-right: 4px solid #ffc107;">
                <strong><i class="fas fa-exclamation-triangle"></i> ملاحظات مهمة:</strong>
                <ul style="margin: 5px 0 0 20px; font-size: 12px; color: #856404;">
                    <li>تأكد من تفعيل SSH على الراوتر</li>
                    <li>تأكد من إمكانية الوصول للراوتر من هذا السيرفر</li>
                    <li>كلمة المرور يتم تشفيرها قبل الحفظ</li>
                </ul>
            </div>
            <div class="modal-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">
                    <i class="fas fa-times"></i> إلغاء
                </button>
                <button type="submit" class="btn-primary">
                    <i class="fas fa-save"></i> حفظ وإضافة
                </button>
            </div>
        </form>
    `;
    
    // Test connection button
    const testBtn = document.createElement('button');
    testBtn.type = 'button';
    testBtn.className = 'btn-secondary';
    testBtn.style.marginLeft = '10px';
    testBtn.innerHTML = '<i class="fas fa-network-wired"></i> اختبار الاتصال';
    testBtn.onclick = async function() {
        const formData = new FormData(document.getElementById('addRouterForm'));
        const data = Object.fromEntries(formData);
        data.port = parseInt(data.port);
        
        if (!data.name || !data.ip_address || !data.username || !data.password) {
            alert('يرجى ملء جميع الحقول المطلوبة أولاً');
            return;
        }
        
        testBtn.disabled = true;
        testBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الاختبار...';
        
        try {
            // Test connection by trying to get router status
            const testResponse = await fetch('/api/routers/test-connection', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (testResponse.ok) {
                alert('✓ الاتصال ناجح! يمكنك الآن حفظ الراوتر.');
            } else {
                const error = await testResponse.json();
                alert('✗ فشل الاتصال: ' + (error.error || 'لا يمكن الاتصال بالراوتر'));
            }
        } catch (error) {
            alert('✗ خطأ في الاتصال: ' + error.message);
        } finally {
            testBtn.disabled = false;
            testBtn.innerHTML = '<i class="fas fa-network-wired"></i> اختبار الاتصال';
        }
    };
    
    document.getElementById('addRouterForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData);
        data.port = parseInt(data.port);
        
        const submitBtn = this.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الحفظ...';
        
        try {
            const response = await fetch('/api/routers', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('✓ تم إضافة الراوتر بنجاح!');
                closeModal();
                loadRoutersTable();
                loadRouters();
            } else {
                const error = await response.json();
                alert('✗ فشل إضافة الراوتر: ' + (error.error || 'خطأ غير معروف'));
            }
        } catch (error) {
            alert('✗ حدث خطأ: ' + error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-save"></i> حفظ وإضافة';
        }
    });
    
    // Add test button to modal actions
    setTimeout(() => {
        const modalActions = document.querySelector('.modal-actions');
        if (modalActions && !modalActions.querySelector('.btn-test-connection')) {
            testBtn.classList.add('btn-test-connection');
            modalActions.insertBefore(testBtn, modalActions.firstChild);
        }
    }, 100);
    
    modal.classList.add('show');
}

async function deleteRouter(routerId) {
    if (!confirm('هل أنت متأكد من حذف هذا الراوتر؟')) return;
    
    try {
        const response = await fetch(`/api/routers/${routerId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadRoutersTable();
            loadRouters();
        }
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

// Hotspot management
async function loadHotspotUsers() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/hotspot/users`);
        if (response.ok) {
            const users = await response.json();
            const tbody = document.getElementById('hotspotTableBody');
            tbody.innerHTML = '';
            
            users.forEach(user => {
                const row = document.createElement('tr');
                const actionCell = document.createElement('td');
                
                // Disable/Enable button
                const toggleBtn = document.createElement('button');
                toggleBtn.className = user.disabled ? 'btn-success' : 'btn-warning';
                toggleBtn.textContent = user.disabled ? 'تفعيل' : 'تعطيل';
                toggleBtn.addEventListener('click', function() {
                    if (user.disabled) {
                        enableHotspotUser(user.id);
                    } else {
                        disableHotspotUser(user.id);
                    }
                });
                
                // Delete button
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn-danger';
                deleteBtn.textContent = 'حذف';
                deleteBtn.style.marginLeft = '5px';
                deleteBtn.addEventListener('click', function() {
                    deleteHotspotUser(user.id);
                });
                
                // Update profile button
                const updateBtn = document.createElement('button');
                updateBtn.className = 'btn-secondary';
                updateBtn.textContent = 'تعديل Profile';
                updateBtn.style.marginLeft = '5px';
                updateBtn.addEventListener('click', function() {
                    showUpdateProfileModal(user.id, 'hotspot');
                });
                
                actionCell.appendChild(toggleBtn);
                actionCell.appendChild(deleteBtn);
                actionCell.appendChild(updateBtn);
                
                row.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.name || '-'}</td>
                    <td>${user.profile || '-'}</td>
                    <td>${user.disabled ? '<span style="color: red;">معطل</span>' : '<span style="color: green;">نشط</span>'}</td>
                `;
                row.appendChild(actionCell);
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading hotspot users:', error);
    }
}

function showAddHotspotUserModal() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    const modal = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = 'إضافة مستخدم Hotspot';
    document.getElementById('modalBody').innerHTML = `
        <form id="addHotspotForm">
            <div class="form-group">
                <label>اسم المستخدم</label>
                <input type="text" name="username" required>
            </div>
            <div class="form-group">
                <label>كلمة المرور</label>
                <input type="password" name="password" required>
            </div>
            <div class="form-group">
                <label>Profile</label>
                <input type="text" name="profile" value="default">
            </div>
            <div class="modal-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">إلغاء</button>
                <button type="submit" class="btn-primary">إضافة</button>
            </div>
        </form>
    `;
    
    document.getElementById('addHotspotForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`/api/routers/${currentRouterId}/hotspot/users`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                closeModal();
                loadHotspotUsers();
            } else {
                const error = await response.json();
                alert('فشل: ' + (error.error || 'Unknown error'));
            }
        } catch (error) {
            alert('حدث خطأ: ' + error.message);
        }
    });
    
    modal.classList.add('show');
}

async function deleteHotspotUser(userId) {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/hotspot/users/${userId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadHotspotUsers();
        }
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

async function disableHotspotUser(userId) {
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/hotspot/users/${userId}/disable`, {
            method: 'POST'
        });
        if (response.ok) loadHotspotUsers();
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

async function enableHotspotUser(userId) {
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/hotspot/users/${userId}/enable`, {
            method: 'POST'
        });
        if (response.ok) loadHotspotUsers();
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

async function loadHotspotActive() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/hotspot/active`);
        if (response.ok) {
            const active = await response.json();
            alert(`عدد المستخدمين النشطين: ${active.length}`);
        }
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

// PPPoE management
async function loadPPPoEAccounts() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/pppoe/accounts`);
        if (response.ok) {
            const accounts = await response.json();
            const tbody = document.getElementById('pppoeTableBody');
            tbody.innerHTML = '';
            
            accounts.forEach(account => {
                const row = document.createElement('tr');
                const actionCell = document.createElement('td');
                
                // Toggle button
                const toggleBtn = document.createElement('button');
                toggleBtn.className = account.disabled ? 'btn-success' : 'btn-warning';
                toggleBtn.textContent = account.disabled ? 'تفعيل' : 'تعطيل';
                toggleBtn.addEventListener('click', function() {
                    if (account.disabled) {
                        enablePPPoEAccount(account.id);
                    } else {
                        disablePPPoEAccount(account.id);
                    }
                });
                
                // Delete button
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn-danger';
                deleteBtn.textContent = 'حذف';
                deleteBtn.style.marginLeft = '5px';
                deleteBtn.addEventListener('click', function() {
                    deletePPPoEAccount(account.id);
                });
                
                actionCell.appendChild(toggleBtn);
                actionCell.appendChild(deleteBtn);
                
                row.innerHTML = `
                    <td>${account.id}</td>
                    <td>${account.name || '-'}</td>
                    <td>${account.profile || '-'}</td>
                    <td>${account.service || '-'}</td>
                    <td>${account.disabled ? '<span style="color: red;">معطل</span>' : '<span style="color: green;">نشط</span>'}</td>
                `;
                row.appendChild(actionCell);
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading PPPoE accounts:', error);
    }
}

function showAddPPPoEModal() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    const modal = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = 'إضافة حساب PPPoE';
    document.getElementById('modalBody').innerHTML = `
        <form id="addPPPoEForm">
            <div class="form-group">
                <label>اسم المستخدم</label>
                <input type="text" name="username" required>
            </div>
            <div class="form-group">
                <label>كلمة المرور</label>
                <input type="password" name="password" required>
            </div>
            <div class="form-group">
                <label>Profile</label>
                <input type="text" name="profile" value="default">
            </div>
            <div class="form-group">
                <label>Service</label>
                <select name="service">
                    <option value="pppoe">PPPoE</option>
                    <option value="pptp">PPTP</option>
                    <option value="l2tp">L2TP</option>
                </select>
            </div>
            <div class="modal-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">إلغاء</button>
                <button type="submit" class="btn-primary">إضافة</button>
            </div>
        </form>
    `;
    
    document.getElementById('addPPPoEForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`/api/routers/${currentRouterId}/pppoe/accounts`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                closeModal();
                loadPPPoEAccounts();
            } else {
                const error = await response.json();
                alert('فشل: ' + (error.error || 'Unknown error'));
            }
        } catch (error) {
            alert('حدث خطأ: ' + error.message);
        }
    });
    
    modal.classList.add('show');
}

async function deletePPPoEAccount(accountId) {
    if (!confirm('هل أنت متأكد من حذف هذا الحساب؟')) return;
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/pppoe/accounts/${accountId}`, {
            method: 'DELETE'
        });
        if (response.ok) loadPPPoEAccounts();
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

async function disablePPPoEAccount(accountId) {
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/pppoe/accounts/${accountId}/disable`, {
            method: 'POST'
        });
        if (response.ok) loadPPPoEAccounts();
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

async function enablePPPoEAccount(accountId) {
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/pppoe/accounts/${accountId}/enable`, {
            method: 'POST'
        });
        if (response.ok) loadPPPoEAccounts();
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

async function loadPPPoEActive() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/pppoe/active`);
        if (response.ok) {
            const active = await response.json();
            alert(`عدد الاتصالات النشطة: ${active.length}`);
        }
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

// Profiles management
async function loadProfiles() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/profiles`);
        if (response.ok) {
            const profiles = await response.json();
            const tbody = document.getElementById('profilesTableBody');
            tbody.innerHTML = '';
            
            profiles.forEach(profile => {
                const row = document.createElement('tr');
                const actionCell = document.createElement('td');
                
                const updateBtn = document.createElement('button');
                updateBtn.className = 'btn-secondary';
                updateBtn.textContent = 'تعديل';
                updateBtn.addEventListener('click', () => showUpdateProfileModal(profile.id, 'profile'));
                
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn-danger';
                deleteBtn.textContent = 'حذف';
                deleteBtn.style.marginLeft = '5px';
                deleteBtn.addEventListener('click', () => deleteProfile(profile.id));
                
                actionCell.appendChild(updateBtn);
                actionCell.appendChild(deleteBtn);
                
                row.innerHTML = `
                    <td>${profile.id}</td>
                    <td>${profile.name || '-'}</td>
                    <td>${profile.rate_limit || '-'}</td>
                    <td>${profile.local_address || '-'}</td>
                    <td>${profile.remote_address || '-'}</td>
                `;
                row.appendChild(actionCell);
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading profiles:', error);
    }
}

function showAddProfileModal() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    const modal = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = 'إضافة Profile';
    document.getElementById('modalBody').innerHTML = `
        <form id="addProfileForm">
            <div class="form-group">
                <label>اسم Profile</label>
                <input type="text" name="name" required>
            </div>
            <div class="form-group">
                <label>Rate Limit (مثال: 10M/10M)</label>
                <input type="text" name="rate_limit">
            </div>
            <div class="form-group">
                <label>Local Address</label>
                <input type="text" name="local_address">
            </div>
            <div class="form-group">
                <label>Remote Address</label>
                <input type="text" name="remote_address">
            </div>
            <div class="modal-actions">
                <button type="button" class="btn-secondary" onclick="closeModal()">إلغاء</button>
                <button type="submit" class="btn-primary">إضافة</button>
            </div>
        </form>
    `;
    
    document.getElementById('addProfileForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`/api/routers/${currentRouterId}/profiles`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                closeModal();
                loadProfiles();
            } else {
                const error = await response.json();
                alert('فشل: ' + (error.error || 'Unknown error'));
            }
        } catch (error) {
            alert('حدث خطأ: ' + error.message);
        }
    });
    
    modal.classList.add('show');
}

function showUpdateProfileModal(id, type) {
    const modal = document.getElementById('modalOverlay');
    if (type === 'hotspot') {
        document.getElementById('modalTitle').textContent = 'تعديل Profile للمستخدم';
        document.getElementById('modalBody').innerHTML = `
            <form id="updateProfileForm">
                <div class="form-group">
                    <label>Profile</label>
                    <input type="text" name="profile" required>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-secondary" onclick="closeModal()">إلغاء</button>
                    <button type="submit" class="btn-primary">تحديث</button>
                </div>
            </form>
        `;
        
        document.getElementById('updateProfileForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            try {
                const response = await fetch(`/api/routers/${currentRouterId}/hotspot/users/${id}/profile`, {
                    method: 'PUT',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(data)
                });
                
                if (response.ok) {
                    closeModal();
                    loadHotspotUsers();
                }
            } catch (error) {
                alert('حدث خطأ: ' + error.message);
            }
        });
    } else {
        document.getElementById('modalTitle').textContent = 'تعديل Profile';
        document.getElementById('modalBody').innerHTML = `
            <form id="updateProfileForm">
                <div class="form-group">
                    <label>Rate Limit</label>
                    <input type="text" name="rate_limit">
                </div>
                <div class="form-group">
                    <label>Local Address</label>
                    <input type="text" name="local_address">
                </div>
                <div class="form-group">
                    <label>Remote Address</label>
                    <input type="text" name="remote_address">
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-secondary" onclick="closeModal()">إلغاء</button>
                    <button type="submit" class="btn-primary">تحديث</button>
                </div>
            </form>
        `;
        
        document.getElementById('updateProfileForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            try {
                const response = await fetch(`/api/routers/${currentRouterId}/profiles/${id}`, {
                    method: 'PUT',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(data)
                });
                
                if (response.ok) {
                    closeModal();
                    loadProfiles();
                }
            } catch (error) {
                alert('حدث خطأ: ' + error.message);
            }
        });
    }
    
    modal.classList.add('show');
}

async function deleteProfile(profileId) {
    if (!confirm('هل أنت متأكد من حذف هذا Profile؟')) return;
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/profiles/${profileId}`, {
            method: 'DELETE'
        });
        if (response.ok) loadProfiles();
    } catch (error) {
        alert('حدث خطأ: ' + error.message);
    }
}

// Queues management
function showQueueTab(type) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.queue-section').forEach(section => section.style.display = 'none');
    
    if (type === 'simple') {
        document.querySelector('.tab-btn').classList.add('active');
        document.getElementById('simpleQueueSection').style.display = 'block';
        loadSimpleQueues();
    } else {
        document.querySelectorAll('.tab-btn')[1].classList.add('active');
        document.getElementById('treeQueueSection').style.display = 'block';
        loadQueueTree();
    }
}

async function loadSimpleQueues() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/queues/simple`);
        if (response.ok) {
            const queues = await response.json();
            const tbody = document.getElementById('simpleQueueTableBody');
            tbody.innerHTML = '';
            
            queues.forEach(queue => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${queue.id}</td>
                    <td>${queue.name || '-'}</td>
                    <td>${queue.target || '-'}</td>
                    <td>${queue.max_limit || '-'}</td>
                    <td>${queue.disabled ? '<span style="color: red;">معطل</span>' : '<span style="color: green;">نشط</span>'}</td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading simple queues:', error);
    }
}

async function loadQueueTree() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/queues/tree`);
        if (response.ok) {
            const queues = await response.json();
            const tbody = document.getElementById('treeQueueTableBody');
            tbody.innerHTML = '';
            
            queues.forEach(queue => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${queue.id}</td>
                    <td>${queue.name || '-'}</td>
                    <td>${queue.parent || '-'}</td>
                    <td>${queue.packet_mark || '-'}</td>
                    <td>${queue.limit_at || '-'}</td>
                    <td>${queue.max_limit || '-'}</td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading queue tree:', error);
    }
}

// Traffic monitoring
async function loadTraffic() {
    if (!currentRouterId) return;
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/traffic`);
        if (response.ok) {
            const traffic = await response.json();
            
            document.getElementById('totalRx').textContent = formatBytes(traffic.total_rx);
            document.getElementById('totalTx').textContent = formatBytes(traffic.total_tx);
            
            const tbody = document.getElementById('trafficTableBody');
            tbody.innerHTML = '';
            
            traffic.interfaces.forEach(iface => {
                const row = document.createElement('tr');
                const total = (iface.rx || 0) + (iface.tx || 0);
                row.innerHTML = `
                    <td>${iface.name}</td>
                    <td>${formatBytes(iface.rx || 0)}</td>
                    <td>${formatBytes(iface.tx || 0)}</td>
                    <td>${formatBytes(total)}</td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading traffic:', error);
    }
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Terminal
function handleTerminalKeyPress(event) {
    if (event.key === 'Enter') {
        executeTerminalCommand();
    }
}

async function executeTerminalCommand() {
    if (!currentRouterId) {
        alert('يرجى اختيار راوتر أولاً');
        return;
    }
    
    const input = document.getElementById('terminalInput');
    const command = input.value.trim();
    
    if (!command) return;
    
    const output = document.getElementById('terminalOutput');
    output.innerHTML += `<div class="terminal-line">$ ${command}</div>`;
    input.value = '';
    
    try {
        const response = await fetch(`/api/routers/${currentRouterId}/command`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({command: command})
        });
        
        if (response.ok) {
            const data = await response.json();
            output.innerHTML += `<div class="terminal-line">${data.result || 'Command executed successfully'}</div>`;
        } else {
            const error = await response.json();
            output.innerHTML += `<div class="terminal-line" style="color: #f48771;">Error: ${error.error}</div>`;
        }
    } catch (error) {
        output.innerHTML += `<div class="terminal-line" style="color: #f48771;">Error: ${error.message}</div>`;
    }
    
    output.scrollTop = output.scrollHeight;
}

// Logs
async function loadLogs() {
    const routerId = document.getElementById('logRouterFilter').value;
    const url = routerId ? `/api/logs?router_id=${routerId}` : '/api/logs';
    
    try {
        const response = await fetch(url);
        if (response.ok) {
            const logs = await response.json();
            const tbody = document.getElementById('logsTableBody');
            tbody.innerHTML = '';
            
            logs.forEach(log => {
                const row = document.createElement('tr');
                const statusColor = log.status === 'SUCCESS' ? 'green' : 'red';
                row.innerHTML = `
                    <td>${log.created_at}</td>
                    <td>${log.router_name || '-'}</td>
                    <td>${log.admin_username}</td>
                    <td>${log.operation_type}</td>
                    <td>${log.operation_details}</td>
                    <td><code>${log.command_executed || '-'}</code></td>
                    <td><span style="color: ${statusColor};">${log.status}</span></td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error loading logs:', error);
    }
}

// Modal functions
function closeModal() {
    const modal = document.getElementById('modalOverlay');
    if (modal) {
        modal.classList.remove('show');
    }
}

function refreshCurrentSection() {
    if (currentSection) {
        showSection(currentSection);
    }
}

// Make all functions globally available for onclick handlers (backup)
// Also set admin username
(function() {
    'use strict';
    
    function assignFunctions() {
        try {
            // DIRECT assignment - no checks
            window.showAddRouterModal = showAddRouterModal;
            window.deleteRouter = deleteRouter;
            window.showAddHotspotUserModal = showAddHotspotUserModal;
            window.deleteHotspotUser = deleteHotspotUser;
            window.disableHotspotUser = disableHotspotUser;
            window.enableHotspotUser = enableHotspotUser;
            window.loadHotspotActive = loadHotspotActive;
            window.showAddPPPoEModal = showAddPPPoEModal;
            window.deletePPPoEAccount = deletePPPoEAccount;
            window.disablePPPoEAccount = disablePPPoEAccount;
            window.enablePPPoEAccount = enablePPPoEAccount;
            window.loadPPPoEActive = loadPPPoEActive;
            window.showAddProfileModal = showAddProfileModal;
            window.showUpdateProfileModal = showUpdateProfileModal;
            window.deleteProfile = deleteProfile;
            window.showQueueTab = showQueueTab;
            window.executeTerminalCommand = executeTerminalCommand;
            window.handleTerminalKeyPress = handleTerminalKeyPress;
            window.closeModal = closeModal;
            window.refreshCurrentSection = refreshCurrentSection;
            
            // Set admin username
            const adminUsernameEl = document.getElementById('adminUsername');
            if (adminUsernameEl) {
                adminUsernameEl.textContent = 'Admin';
            }
            
            console.log('✅ All functions assigned to window');
            return true;
        } catch (e) {
            console.warn('⚠️ Retrying...', e.message);
            return false;
        }
    }
    
    // Try immediately and multiple times
    if (!assignFunctions()) {
        setTimeout(assignFunctions, 50);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', assignFunctions);
    }
    setTimeout(assignFunctions, 100);
    setTimeout(assignFunctions, 300);
    setTimeout(assignFunctions, 500);
})();

