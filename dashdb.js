// ==========================================================================
// Roxas Community Hospital - FIFO Controller with Audio Announcement
// ==========================================================================

const appState = {
    currentQueue: 23,
    nextQueue: 24,
    patients: [
        { id: '023', name: 'Juan Dela Cruz', sex: 'Male', birthdate: '05/12/1985', type: 'Old', department: 'General Checkup', status: 'In Service' },
        { id: '024', name: 'Maria Santos', sex: 'Female', birthdate: '08/21/1992', type: 'New', department: 'Pediatrics', status: 'In Queue' },
        { id: '025', name: 'Pedro Reyes', sex: 'Male', birthdate: '11/03/1978', type: 'Old', department: 'Cardiology', status: 'In Queue' },
        { id: '026', name: 'Ana Garcia', sex: 'Female', birthdate: '02/14/1995', type: 'New', department: 'Dermatology', status: 'In Queue' },
        { id: '027', name: 'Luis Moreno', sex: 'Male', birthdate: '07/30/1988', type: 'Old', department: 'General Checkup', status: 'In Queue' }
    ],
    activities: [
        { text: 'Juan Dela Cruz registered successfully', time: '10:23 AM', icon: '➕', color: 'emerald' },
        { text: 'Called Queue #022 - Pedro Reyes', time: '10:20 AM', icon: '📢', color: 'blue' },
        { text: 'Maria Santos marked as served', time: '10:18 AM', icon: '✅', color: 'purple' }
    ]
};

// Initialize Application on DOM Content Load
document.addEventListener('DOMContentLoaded', () => {
    initClock();
    renderAllViews();
});

// Live Running Clock Widget
function initClock() {
    const update = () => {
        const now = new Date();
        let h = now.getHours();
        const m = now.getMinutes();
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        const minStr = m < 10 ? '0' + m : m;
        
        const clockElement = document.getElementById('live-clock');
        if (clockElement) {
            clockElement.textContent = `${h}:${minStr} ${ampm}`;
        }
        
        const dateElement = document.getElementById('clock-date');
        if (dateElement) {
            const options = { month: 'short', day: 'numeric', year: 'numeric' };
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    };
    update();
    setInterval(update, 1000);
}

// Navigation View Switcher Logic
function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach(sec => {
        sec.classList.remove('active');
        sec.style.display = 'none';
    });
    
    const activeSec = document.getElementById(`view-${viewId}`);
    if (activeSec) {
        activeSec.classList.add('active');
        activeSec.style.display = 'block';
    }

    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const activeBtn = document.getElementById(`nav-${viewId}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    const titles = {
        'dashboard': ['Good morning, Admin!', 'Welcome back to Roxas Community Hospital'],
        'register-patient': ['Patient Registration', 'Add new patient records into hospital database'],
        'call-next-queue': ['Queue Calling Console', 'Live FIFO queue management control'],
        'patients': ['Patient Records', 'Complete database of registered hospital patients'],
        'queue-monitor': ['Queue Monitor', 'Real-time FIFO queue broadcast screen'],
        'appointments': ['Appointments Schedule', 'Manage upcoming doctor visits'],
        'departments': ['Hospital Departments', 'Medical units and active patient distributions'],
        'doctors': ['Medical Staff & Doctors', 'Directory of attending physicians'],
        'reports': ['Analytics & Reports', 'Comprehensive hospital operational insights'],
        'settings': ['System Settings', 'Configure hospital options and preferences']
    };

    if (titles[viewId]) {
        const titleEl = document.getElementById('page-title');
        const subtitleEl = document.getElementById('page-subtitle');
        if (titleEl) titleEl.textContent = titles[viewId][0];
        if (subtitleEl) subtitleEl.textContent = titles[viewId][1];
    }
}

// Mobile Sidebar Toggle Controller
function toggleSidebarMobile() {
    const aside = document.querySelector('aside');
    if (aside) {
        aside.classList.toggle('show');
    }
}

// Text-to-Speech Announcer Function (Speaks ONLY the queue number)
function announceQueueNumber(queueNumberStr) {
    if ('speechSynthesis' in window) {
        // Stop any ongoing speech
        window.speechSynthesis.cancel();
        
        // Convert string number (e.g., "023") to a clean integer sound or phrase (e.g., "Queue number 23")
        const numericValue = parseInt(queueNumberStr, 10);
        const announcementText = `Queue number, ${numericValue}`;
        
        const utterance = new SpeechSynthesisUtterance(announcementText);
        utterance.rate = 0.9; // Slightly slower for clarity in a hospital setting
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        window.speechSynthesis.speak(utterance);
    }
}

// FIFO Queue Call Next: Removes oldest element and triggers audio announcer
function triggerCallQueue() {
    const nextPatientIndex = appState.patients.findIndex(p => p.status === 'In Queue');
    
    if (nextPatientIndex === -1) {
        showToast('No more patients waiting in the FIFO queue!', 'info');
        return;
    }

    appState.patients.forEach(p => {
        if (p.status === 'In Service') p.status = 'Served';
    });

    const calledPatient = appState.patients[nextPatientIndex];
    calledPatient.status = 'In Service';
    
    appState.currentQueue = parseInt(calledPatient.id, 10);
    appState.nextQueue = appState.currentQueue + 1;
    
    const curStr = String(appState.currentQueue).padStart(3, '0');
    const nextWaiting = appState.patients.find(p => p.status === 'In Queue');
    const nextStr = nextWaiting ? nextWaiting.id : String(appState.nextQueue).padStart(3, '0');
    
    // Update DOM text elements
    const dashCurr = document.getElementById('dash-current-q');
    const dashNext = document.getElementById('dash-next-q');
    const consoleCurr = document.getElementById('console-current-q');
    const monitorBig = document.getElementById('monitor-big-q');
    
    if (dashCurr) dashCurr.textContent = curStr;
    if (dashNext) dashNext.textContent = nextStr;
    if (consoleCurr) consoleCurr.textContent = curStr;
    if (monitorBig) monitorBig.textContent = curStr;
    
    // Trigger Speech Synthesizer Announcer for Queue Number Only
    announceQueueNumber(curStr);
    
    logActivity(`Called Queue #${curStr} - ${calledPatient.name}`, '📢', 'blue');
    renderAllViews();
    showToast(`Calling Queue #${curStr}: ${calledPatient.name}`, 'info');
}

// Quick Dashboard Patient Registration Handler
function handleQuickRegister(e) {
    e.preventDefault();
    const nameInput = document.getElementById('qr-name');
    const sexInput = document.getElementById('qr-sex');
    const bdayInput = document.getElementById('qr-bday');
    
    if (!nameInput || !sexInput) return;
    
    const name = nameInput.value;
    const sex = sexInput.value;
    const bday = bdayInput && bdayInput.value ? bdayInput.value : '01/01/1990';
    
    addNewPatientRecord(name, sex, bday, 'New');
    
    nameInput.value = '';
    if (bdayInput) bdayInput.value = '';
}

// Full Page Patient Registration Form Handler
function handleFullPatientSubmit(e) {
    e.preventDefault();
    const nameInput = document.getElementById('fp-name');
    const sexInput = document.getElementById('fp-sex');
    const bdayInput = document.getElementById('fp-bday');
    const typeInput = document.getElementById('fp-type');
    
    if (!nameInput || !sexInput || !bdayInput || !typeInput) return;
    
    const name = nameInput.value;
    const sex = sexInput.value;
    const bday = bdayInput.value;
    const type = typeInput.value;
    
    addNewPatientRecord(name, sex, bday, type);
    
    e.target.reset();
    switchView('dashboard');
}

// Core FIFO Function: Append newly registered patient to the END of the queue array
function addNewPatientRecord(name, sex, bday, type) {
    const maxId = appState.patients.reduce((max, p) => Math.max(max, parseInt(p.id, 10)), 22);
    const newId = String(maxId + 1).padStart(3, '0');
    
    appState.patients.push({
        id: newId, 
        name: name, 
        sex: sex, 
        birthdate: bday, 
        type: type, 
        department: 'General Checkup', 
        status: 'In Queue'
    });
    
    logActivity(`Registered #${newId} - ${name} (Added to FIFO tail)`, '➕', 'emerald');
    renderAllViews();
    showToast(`Patient ${name} added to queue as #${newId}!`, 'success');
}

// Record Activity Item to System Log Feed
function logActivity(text, icon, color) {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    appState.activities.unshift({ text, time: timeNow, icon, color });
    if (appState.activities.length > 10) {
        appState.activities.pop();
    }
}

// Centralized View Renderer for Tables and Feeds supporting FIFO ordering
function renderAllViews() {
    const dashTbody = document.getElementById('dash-queue-tbody');
    const consoleTbody = document.getElementById('queue-console-tbody');
    const fullPatientsTbody = document.getElementById('full-patients-tbody');
    const activityFeed = document.getElementById('activity-feed');
    const fullActivityFeed = document.getElementById('full-activity-feed');

    const waitingPatients = appState.patients.filter(p => p.status === 'In Queue');

    if (dashTbody) {
        dashTbody.innerHTML = waitingPatients.slice(0, 5).map((p, idx) => `
            <tr style="${idx === 0 ? 'background: rgba(37, 99, 235, 0.05); font-weight: bold; color: #2563eb;' : ''}">
                <td style="padding: 10px 0;">${p.id}</td>
                <td style="padding: 10px 0;">${p.name}</td>
                <td style="padding: 10px 0;">${p.department}</td>
            </tr>
        `).join('');
    }

    if (consoleTbody) {
        consoleTbody.innerHTML = waitingPatients.slice(0, 5).map(p => `
            <tr>
                <td style="padding: 10px 0; font-weight: bold;">${p.id}</td>
                <td style="padding: 10px 0;">${p.name}</td>
                <td style="padding: 10px 0;">${p.department}</td>
            </tr>
        `).join('');
    }

    if (fullPatientsTbody) {
        fullPatientsTbody.innerHTML = appState.patients.map(p => `
            <tr>
                <td style="padding: 12px; font-weight: bold; color: #2563eb;">P${p.id}</td>
                <td style="padding: 12px; font-weight: bold; color: #1e293b;">${p.name}</td>
                <td style="padding: 12px;"><span style="padding: 4px 10px; border-radius: 999px; font-size: 10px; font-weight: 700; background: ${p.sex === 'Male' ? '#eff6ff; color: #2563eb;' : '#fdf2f8; color: #db2777;'}">${p.sex}</span></td>
                <td style="padding: 12px;">${p.birthdate}</td>
                <td style="padding: 12px;"><span style="padding: 4px 10px; border-radius: 999px; font-size: 10px; font-weight: 700; background: #ecfdf5; color: #059669;">${p.type}</span></td>
                <td style="padding: 12px;">${p.department}</td>
                <td style="padding: 12px;"><span style="display: flex; align-items: center; gap: 6px; color: ${p.status === 'In Service' ? '#2563eb' : '#059669'}; font-weight: bold;"><span style="width: 6px; height: 6px; border-radius: 50%; background: ${p.status === 'In Service' ? '#2563eb' : '#059669'};"></span> ${p.status}</span></td>
            </tr>
        `).join('');
    }

    const renderActivityHTML = appState.activities.map(act => `
        <div class="activity-item" style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px;">
            <div class="activity-icon" style="width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: #f1f5f9; color: #334155;">
                <span>${act.icon}</span>
            </div>
            <div style="flex: 1;">
                <p style="font-weight: bold; color: #1e293b; line-height: 1.25;">${act.text}</p>
                <span style="font-size: 10px; color: #94a3b8; margin-top: 2px; display: block;">${act.time}</span>
            </div>
        </div>
    `).join('');

    if (activityFeed) activityFeed.innerHTML = renderActivityHTML;
    if (fullActivityFeed) fullActivityFeed.innerHTML = renderActivityHTML;
}

// Settings Form Saving Handler
function saveSettings(e) {
    e.preventDefault();
    showToast('Hospital settings saved successfully!', 'success');
}

// Reusable Toast Notification Popup Trigger
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed; 
        bottom: 24px; 
        right: 24px; 
        z-index: 50; 
        padding: 12px 20px; 
        border-radius: 12px; 
        color: white; 
        font-size: 12px; 
        font-weight: bold; 
        background: ${type === 'success' ? '#059669' : '#2563eb'}; 
        box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); 
        display: flex; 
        align-items: center; 
        gap: 8px;
        transition: all 0.3s ease;
    `;
    toast.innerHTML = `<span>✔</span> ${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}