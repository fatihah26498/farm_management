// Constants and State
let BLYNK_TOKEN = '';
let blynkInterval = null;
const UPDATE_INTERVAL = 5000; // 5 seconds

const elements = {
    clock: document.getElementById('realtime-clock'),
    deviceStatus: document.getElementById('device-status'),
    blynkTokenInput: document.getElementById('blynk-token'),
    connectBtn: document.getElementById('connect-btn'),
    tdsValue: document.getElementById('tds-value'),
    waterEligibility: document.getElementById('water-eligibility'),
    pumpStatus: document.getElementById('pump-status'),
    relayStatus: document.getElementById('relay-status'),
    qualityLevel: document.getElementById('quality-level'),
    activityLog: document.getElementById('activity-log'),
    notificationContainer: document.getElementById('notification-container'),
    waterStatusCard: document.getElementById('water-status-card')
};

// 1. Realtime Clock
function updateClock() {
    const now = new Date();
    elements.clock.textContent = now.toLocaleTimeString('en-US', { hour12: false });
}
setInterval(updateClock, 1000);
updateClock();

// 2. Chart.js Initialization
const ctx = document.getElementById('tdsChart').getContext('2d');
const tdsChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'TDS Value (ppm)',
            data: [],
            borderColor: '#bc13fe',
            backgroundColor: 'rgba(188, 19, 254, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: { color: '#a0a0a0' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#a0a0a0' }
            }
        },
        plugins: {
            legend: { display: false }
        }
    }
});

// 3. Activity Log & Notifications
function addLog(message) {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    const logItem = document.createElement('div');
    logItem.className = 'log-item';
    logItem.innerHTML = `<span class="log-time">[${time}]</span> ${message}`;
    elements.activityLog.prepend(logItem);

    // Keep only last 50 logs
    if (elements.activityLog.children.length > 50) {
        elements.activityLog.removeChild(elements.activityLog.lastChild);
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    elements.notificationContainer.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 500);
    }, 4000);
}

// 4. Blynk API Integration
async function fetchBlynkData(pin) {
    if (!BLYNK_TOKEN) return null;
    const url = `https://blynk.cloud/external/api/get?token=${BLYNK_TOKEN}&${pin}`;
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.text();
        return data;
    } catch (error) {
        console.error(`Error fetching ${pin}:`, error);
        return null;
    }
}

async function updateDashboard() {
    // V0: TDS Value
    // V1: Pump Status
    // V2: Relay Status
    // V3: Water Status (Backend Logic if available, else derived)

    const v0 = await fetchBlynkData('v0');
    const v1 = await fetchBlynkData('v1');
    const v2 = await fetchBlynkData('v2');
    const v3 = await fetchBlynkData('v3');

    if (v0 !== null) {
        const tds = parseInt(v0);
        elements.tdsValue.textContent = tds;
        updateWaterQuality(tds);
        updateChart(tds);

        if (tds > 500) {
            showNotification('ALERT: TDS levels are high!', 'danger');
        }
    }

    if (v1 !== null) {
        const pump = v1 == '1' ? 'ON' : 'OFF';
        const prev = elements.pumpStatus.textContent;
        elements.pumpStatus.textContent = pump;
        elements.pumpStatus.className = `toggle-status ${pump === 'ON' ? 'status-on' : 'status-off'}`;

        if (prev !== pump) {
            addLog(`Pump turned ${pump}`);
        }
    }

    if (v2 !== null) {
        const relay = v2 == '1' ? 'ON' : 'OFF';
        const prev = elements.relayStatus.textContent;
        elements.relayStatus.textContent = relay;
        elements.relayStatus.className = `toggle-status ${relay === 'ON' ? 'status-on' : 'status-off'}`;

        if (prev !== relay) {
            addLog(`Relay turned ${relay}`);
        }
    }

    // Water Status Card (V3 or Logic)
    if (v3 !== null || v0 !== null) {
        const statusVal = v3 !== null ? v3 : (parseInt(v0) <= 300 ? '1' : '0');
        const isEligible = statusVal == '1';
        const prevStatus = elements.waterEligibility.textContent;

        elements.waterEligibility.textContent = isEligible ? 'LAYAK MINUM' : 'TIDAK LAYAK';
        elements.waterEligibility.className = `status-value ${isEligible ? 'eligible' : 'not-eligible'}`;

        const currentStatusText = isEligible ? 'LAYAK MINUM' : 'TIDAK LAYAK';
        if (prevStatus !== currentStatusText && prevStatus !== 'CHECKING...') {
            addLog(`Water status changed to: ${currentStatusText}`);
            if (!isEligible) showNotification('WARNING: Water quality is now UNFIT for drinking!', 'danger');
        }
    }

    // Set Online Status if we got any data
    if (v0 !== null || v1 !== null || v2 !== null) {
        elements.deviceStatus.textContent = 'ONLINE';
        elements.deviceStatus.className = 'status-badge online';
    } else {
        elements.deviceStatus.textContent = 'OFFLINE';
        elements.deviceStatus.className = 'status-badge offline';
    }
}

function updateWaterQuality(tds) {
    let quality = '';
    let className = '';

    if (tds <= 50) {
        quality = 'Sangat Baik';
        className = 'eligible';
    } else if (tds <= 150) {
        quality = 'Baik';
        className = 'eligible';
    } else if (tds <= 300) {
        quality = 'Kurang Baik';
        className = 'status-off';
    } else {
        quality = 'Buruk';
        className = 'not-eligible';
    }

    elements.qualityLevel.textContent = quality;
    elements.qualityLevel.className = `quality-value ${className}`;
}

function updateChart(value) {
    const now = new Date().toLocaleTimeString('en-US', { hour12: false, minute: '2-digit', second: '2-digit' });

    tdsChart.data.labels.push(now);
    tdsChart.data.datasets[0].data.push(value);

    // Keep only last 10 points
    if (tdsChart.data.labels.length > 10) {
        tdsChart.data.labels.shift();
        tdsChart.data.datasets[0].data.shift();
    }

    tdsChart.update('none'); // Update without animation for performance
}

// 5. Event Listeners
elements.connectBtn.addEventListener('click', () => {
    const token = elements.blynkTokenInput.value.trim();
    if (token) {
        BLYNK_TOKEN = token;
        showNotification('Connecting to Blynk Cloud...');
        addLog('Connecting with token: ' + token.substring(0, 4) + '****');

        if (blynkInterval) clearInterval(blynkInterval);

        // Immediate fetch
        updateDashboard();

        // Set interval
        blynkInterval = setInterval(updateDashboard, UPDATE_INTERVAL);
    } else {
        showNotification('Please enter a valid token!', 'danger');
    }
});

// Initial Log
addLog('Dashboard Ready. Enter Blynk Token to start monitoring.');
