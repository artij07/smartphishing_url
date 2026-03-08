// CyberShield Browser Extension - Background Service Worker

class CyberShieldBackground {
    constructor() {
        this.apiUrl = 'http://localhost:5000';
        this.init();
    }

    init() {
        // Listen for tab updates
        chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
            if (changeInfo.status === 'complete' && tab.url) {
                this.handleTabUpdate(tab);
            }
        });

        // Listen for navigation events
        chrome.webNavigation.onCompleted.addListener((details) => {
            if (details.frameId === 0) { // Main frame only
                this.handleNavigation(details);
            }
        });

        // Handle extension icon click
        chrome.action.onClicked.addListener((tab) => {
            this.handleIconClick(tab);
        });

        // Listen for messages from content scripts
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            this.handleMessage(request, sender, sendResponse);
            return true; // Keep message channel open for async response
        });

        // Set up context menus
        this.setupContextMenus();

        // Initialize badge
        this.updateBadge('', '#00ff41');
    }

    async handleTabUpdate(tab) {
        // Skip certain URLs
        if (this.shouldSkipUrl(tab.url)) {
            return;
        }

        // Check if auto-protection is enabled
        const settings = await chrome.storage.sync.get(['autoProtection']);
        if (settings.autoProtection === false) {
            return;
        }

        // Quick scan for known threats
        this.quickScan(tab);
    }

    async handleNavigation(details) {
        // Update badge for the tab
        this.updateBadgeForTab(details.tabId);
    }

    handleIconClick(tab) {
        // Open popup or main application
        chrome.tabs.create({
            url: `${this.apiUrl}?url=${encodeURIComponent(tab.url)}`
        });
    }

    async handleMessage(request, sender, sendResponse) {
        switch (request.action) {
            case 'scanUrl':
                const result = await this.scanUrl(request.url);
                sendResponse(result);
                break;
                
            case 'reportPhishing':
                const reportResult = await this.reportPhishing(request.data);
                sendResponse(reportResult);
                break;
                
            case 'updateBadge':
                this.updateBadgeForTab(sender.tab.id, request.text, request.color);
                break;
        }
    }

    setupContextMenus() {
        chrome.contextMenus.create({
            id: 'cybershield-scan-link',
            title: '🛡️ Scan with CyberShield',
            contexts: ['link']
        });

        chrome.contextMenus.create({
            id: 'cybershield-report-page',
            title: '🚩 Report as Phishing',
            contexts: ['page']
        });

        chrome.contextMenus.onClicked.addListener((info, tab) => {
            this.handleContextMenuClick(info, tab);
        });
    }

    async handleContextMenuClick(info, tab) {
        switch (info.menuItemId) {
            case 'cybershield-scan-link':
                if (info.linkUrl) {
                    const result = await this.scanUrl(info.linkUrl);
                    this.showScanResult(result, tab.id);
                }
                break;
                
            case 'cybershield-report-page':
                chrome.tabs.create({
                    url: `${this.apiUrl}#report`
                });
                break;
        }
    }

    async quickScan(tab) {
        try {
            // Check cache first
            const cached = await this.getCachedResult(tab.url);
            if (cached) {
                this.handleScanResult(cached, tab);
                return;
            }

            // Perform quick scan
            const result = await this.scanUrl(tab.url);
            
            if (result) {
                this.handleScanResult(result, tab);
                await this.cacheResult(tab.url, result);
            }
        } catch (error) {
            console.log('CyberShield: Quick scan failed', error);
        }
    }

    async scanUrl(url) {
        try {
            const response = await fetch(`${this.apiUrl}/scan`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: url })
            });

            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.error('Scan error:', error);
        }
        
        return null;
    }

    async reportPhishing(data) {
        try {
            const response = await fetch(`${this.apiUrl}/report`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            return response.ok;
        } catch (error) {
            console.error('Report error:', error);
            return false;
        }
    }

    handleScanResult(result, tab) {
        // Update badge based on result
        let badgeText = '';
        let badgeColor = '#00ff41';

        switch (result.status) {
            case 'phishing':
                badgeText = '🚨';
                badgeColor = '#ff0040';
                
                // Show notification for high-risk sites
                if (result.risk_score >= 70) {
                    chrome.notifications.create({
                        type: 'basic',
                        iconUrl: 'icons/icon48.png',
                        title: '🚨 CyberShield Alert',
                        message: `Phishing website detected! Risk: ${result.risk_score}/100`
                    });
                }
                break;
                
            case 'suspicious':
                badgeText = '⚠️';
                badgeColor = '#ffaa00';
                break;
                
            case 'safe':
                badgeText = '✅';
                badgeColor = '#00ff41';
                break;
        }

        this.updateBadgeForTab(tab.id, badgeText, badgeColor);
    }

    showScanResult(result, tabId) {
        // Send result to content script for display
        chrome.tabs.sendMessage(tabId, {
            action: 'showScanResult',
            result: result
        });
    }

    updateBadge(text, color) {
        chrome.action.setBadgeText({ text: text });
        chrome.action.setBadgeBackgroundColor({ color: color });
    }

    updateBadgeForTab(tabId, text = '', color = '#00ff41') {
        chrome.action.setBadgeText({ text: text, tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: color, tabId: tabId });
    }

    async getCachedResult(url) {
        const result = await chrome.storage.local.get([url]);
        const cached = result[url];
        
        if (cached && Date.now() - cached.timestamp < 1800000) { // 30 minutes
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

    shouldSkipUrl(url) {
        if (!url) return true;
        
        const skipPatterns = [
            'chrome://',
            'chrome-extension://',
            'moz-extension://',
            'about:',
            'file://',
            'data:',
            'javascript:',
            'localhost:5000' // Don't scan our own app
        ];

        return skipPatterns.some(pattern => url.startsWith(pattern));
    }
}

// Initialize background service
new CyberShieldBackground();