// CyberShield Browser Extension - Popup Script

class CyberShieldPopup {
    constructor() {
        this.apiUrl = 'http://localhost:5000';
        this.init();
    }

    async init() {
        // Get current tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        this.currentTab = tab;
        
        // Update UI with current URL
        document.getElementById('currentUrl').textContent = tab.url;
        
        // Check if URL was already scanned
        const cachedResult = await this.getCachedResult(tab.url);
        
        if (cachedResult) {
            this.displayResult(cachedResult);
        } else {
            // Scan current URL
            this.scanCurrentUrl();
        }
        
        // Setup event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('scanBtn').addEventListener('click', () => {
            this.openDetailedScan();
        });
        
        document.getElementById('reportBtn').addEventListener('click', () => {
            this.reportPhishing();
        });
        
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.openSettings();
        });
    }

    async scanCurrentUrl() {
        try {
            const response = await fetch(`${this.apiUrl}/scan`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: this.currentTab.url })
            });

            if (response.ok) {
                const result = await response.json();
                this.displayResult(result);
                
                // Cache result for 1 hour
                await this.cacheResult(this.currentTab.url, result);
                
                // Show notification if phishing detected
                if (result.status === 'phishing') {
                    this.showPhishingWarning(result);
                }
            } else {
                this.showError('Failed to scan URL');
            }
        } catch (error) {
            console.error('Scan error:', error);
            this.showError('Connection failed - Make sure CyberShield server is running');
        }
    }

    displayResult(result) {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('content').style.display = 'block';
        
        const riskCircle = document.getElementById('riskCircle');
        const riskStatus = document.getElementById('riskStatus');
        const riskScore = document.getElementById('riskScore');
        
        // Update risk score
        riskCircle.textContent = result.risk_score;
        riskScore.textContent = `Risk Score: ${result.risk_score}/100`;
        
        // Update status and styling
        riskCircle.className = 'risk-circle';
        
        switch (result.status) {
            case 'safe':
                riskCircle.classList.add('risk-safe');
                riskStatus.textContent = '✅ Safe Website';
                break;
            case 'suspicious':
                riskCircle.classList.add('risk-suspicious');
                riskStatus.textContent = '⚠️ Suspicious';
                break;
            case 'phishing':
                riskCircle.classList.add('risk-phishing');
                riskStatus.textContent = '🚨 Phishing Detected';
                break;
        }
    }

    async showPhishingWarning(result) {
        // Create notification
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: '🚨 CyberShield Alert',
            message: `Phishing website detected! Risk Score: ${result.risk_score}/100`
        });
        
        // Inject warning overlay into page
        chrome.tabs.sendMessage(this.currentTab.id, {
            action: 'showPhishingWarning',
            data: result
        });
    }

    async getCachedResult(url) {
        const result = await chrome.storage.local.get([url]);
        const cached = result[url];
        
        if (cached && Date.now() - cached.timestamp < 3600000) { // 1 hour
            return cached.data;
        }
        
        return null;
    }

    async cacheResult(url, data) {
        await chrome.storage.local.set({
            [url]: {
                data: data,
                timestamp: Date.now()
            }
        });
    }

    openDetailedScan() {
        chrome.tabs.create({
            url: `${this.apiUrl}?url=${encodeURIComponent(this.currentTab.url)}`
        });
    }

    reportPhishing() {
        chrome.tabs.create({
            url: `${this.apiUrl}#report`
        });
        
        // Pre-fill the report form
        setTimeout(() => {
            chrome.tabs.sendMessage(this.currentTab.id, {
                action: 'prefillReport',
                url: this.currentTab.url
            });
        }, 1000);
    }

    openSettings() {
        chrome.runtime.openOptionsPage();
    }

    showError(message) {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('content').innerHTML = `
            <div style="text-align: center; padding: 20px; color: #ff0040;">
                <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
                <div>${message}</div>
            </div>
        `;
        document.getElementById('content').style.display = 'block';
    }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CyberShieldPopup();
});