// CyberShield Browser Extension - Content Script

class CyberShieldContent {
    constructor() {
        this.warningShown = false;
        this.init();
    }

    init() {
        // Listen for messages from popup
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.action === 'showPhishingWarning') {
                this.showPhishingOverlay(request.data);
            } else if (request.action === 'prefillReport') {
                this.prefillReportForm(request.url);
            }
        });

        // Auto-scan on page load if enabled
        this.autoScanPage();
    }

    async autoScanPage() {
        // Check if auto-scan is enabled
        const settings = await chrome.storage.sync.get(['autoScan']);
        
        if (settings.autoScan !== false) { // Default to true
            this.scanCurrentPage();
        }
    }

    async scanCurrentPage() {
        const currentUrl = window.location.href;
        
        // Skip scanning for certain URLs
        if (this.shouldSkipUrl(currentUrl)) {
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: currentUrl })
            });

            if (response.ok) {
                const result = await response.json();
                
                if (result.status === 'phishing' && result.risk_score >= 70) {
                    this.showPhishingOverlay(result);
                } else if (result.status === 'suspicious' && result.risk_score >= 50) {
                    this.showSuspiciousWarning(result);
                }
            }
        } catch (error) {
            console.log('CyberShield: Auto-scan failed (server may be offline)');
        }
    }

    shouldSkipUrl(url) {
        const skipPatterns = [
            'chrome://',
            'chrome-extension://',
            'moz-extension://',
            'about:',
            'file://',
            'localhost:5000' // Don't scan our own app
        ];

        return skipPatterns.some(pattern => url.startsWith(pattern));
    }

    showPhishingOverlay(result) {
        if (this.warningShown) return;
        this.warningShown = true;

        // Create overlay
        const overlay = document.createElement('div');
        overlay.id = 'cybershield-phishing-overlay';
        overlay.innerHTML = `
            <div class="cybershield-overlay-backdrop">
                <div class="cybershield-warning-modal">
                    <div class="cybershield-warning-header">
                        <div class="cybershield-warning-icon">🚨</div>
                        <h2>PHISHING WEBSITE DETECTED</h2>
                        <div class="cybershield-risk-score">Risk Score: ${result.risk_score}/100</div>
                    </div>
                    
                    <div class="cybershield-warning-content">
                        <p><strong>⚠️ This website may be attempting to steal your personal information!</strong></p>
                        
                        <div class="cybershield-warnings">
                            ${result.warnings.map(warning => `
                                <div class="cybershield-warning-item">
                                    <span class="cybershield-warning-bullet">•</span>
                                    <span>${warning}</span>
                                </div>
                            `).join('')}
                        </div>
                        
                        <div class="cybershield-safety-tips">
                            <h4>🛡️ Safety Recommendations:</h4>
                            <ul>
                                <li>Do not enter any personal information</li>
                                <li>Do not download any files</li>
                                <li>Close this website immediately</li>
                                <li>Report this website if you believe it's malicious</li>
                            </ul>
                        </div>
                    </div>
                    
                    <div class="cybershield-warning-actions">
                        <button class="cybershield-btn cybershield-btn-danger" onclick="window.history.back()">
                            ← Go Back Safely
                        </button>
                        <button class="cybershield-btn cybershield-btn-secondary" onclick="document.getElementById('cybershield-phishing-overlay').remove()">
                            Continue Anyway (Not Recommended)
                        </button>
                        <button class="cybershield-btn cybershield-btn-primary" onclick="window.open('http://localhost:5000#report', '_blank')">
                            🚩 Report This Site
                        </button>
                    </div>
                    
                    <div class="cybershield-branding">
                        Protected by <strong>CyberShield</strong>
                    </div>
                </div>
            </div>
        `;

        // Add styles
        const styles = `
            <style>
                #cybershield-phishing-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 999999;
                    font-family: 'Segoe UI', sans-serif;
                }
                
                .cybershield-overlay-backdrop {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.95);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                }
                
                .cybershield-warning-modal {
                    background: linear-gradient(135deg, #1a1f2e 0%, #0a0e1a 100%);
                    border: 2px solid #ff0040;
                    border-radius: 15px;
                    max-width: 600px;
                    width: 100%;
                    color: white;
                    box-shadow: 0 20px 60px rgba(255, 0, 64, 0.3);
                    animation: cybershield-pulse 2s ease-in-out infinite;
                }
                
                @keyframes cybershield-pulse {
                    0%, 100% { box-shadow: 0 20px 60px rgba(255, 0, 64, 0.3); }
                    50% { box-shadow: 0 20px 60px rgba(255, 0, 64, 0.6); }
                }
                
                .cybershield-warning-header {
                    text-align: center;
                    padding: 30px 30px 20px;
                    border-bottom: 1px solid #333;
                }
                
                .cybershield-warning-icon {
                    font-size: 48px;
                    margin-bottom: 15px;
                    animation: cybershield-shake 0.5s ease-in-out infinite;
                }
                
                @keyframes cybershield-shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                
                .cybershield-warning-header h2 {
                    color: #ff0040;
                    margin: 0 0 10px;
                    font-size: 24px;
                    font-weight: bold;
                }
                
                .cybershield-risk-score {
                    background: #ff0040;
                    color: white;
                    padding: 5px 15px;
                    border-radius: 20px;
                    display: inline-block;
                    font-weight: bold;
                }
                
                .cybershield-warning-content {
                    padding: 20px 30px;
                }
                
                .cybershield-warnings {
                    background: rgba(255, 0, 64, 0.1);
                    border: 1px solid #ff0040;
                    border-radius: 8px;
                    padding: 15px;
                    margin: 15px 0;
                }
                
                .cybershield-warning-item {
                    display: flex;
                    align-items: flex-start;
                    margin-bottom: 8px;
                    color: #ff6b6b;
                }
                
                .cybershield-warning-bullet {
                    margin-right: 8px;
                    color: #ff0040;
                    font-weight: bold;
                }
                
                .cybershield-safety-tips {
                    background: rgba(0, 255, 65, 0.1);
                    border: 1px solid #00ff41;
                    border-radius: 8px;
                    padding: 15px;
                    margin-top: 15px;
                }
                
                .cybershield-safety-tips h4 {
                    color: #00ff41;
                    margin: 0 0 10px;
                }
                
                .cybershield-safety-tips ul {
                    margin: 0;
                    padding-left: 20px;
                }
                
                .cybershield-safety-tips li {
                    margin-bottom: 5px;
                    color: #ccc;
                }
                
                .cybershield-warning-actions {
                    padding: 20px 30px 30px;
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                    justify-content: center;
                }
                
                .cybershield-btn {
                    padding: 12px 20px;
                    border: none;
                    border-radius: 8px;
                    font-weight: bold;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-size: 14px;
                }
                
                .cybershield-btn-danger {
                    background: #ff0040;
                    color: white;
                }
                
                .cybershield-btn-primary {
                    background: #00ff41;
                    color: #000;
                }
                
                .cybershield-btn-secondary {
                    background: transparent;
                    color: #ccc;
                    border: 1px solid #666;
                }
                
                .cybershield-btn:hover {
                    transform: translateY(-2px);
                }
                
                .cybershield-branding {
                    text-align: center;
                    padding: 15px;
                    border-top: 1px solid #333;
                    color: #888;
                    font-size: 12px;
                }
            </style>
        `;

        overlay.innerHTML = styles + overlay.innerHTML;
        document.body.appendChild(overlay);

        // Prevent page interaction
        document.body.style.overflow = 'hidden';
    }

    showSuspiciousWarning(result) {
        // Show a less intrusive warning for suspicious sites
        const banner = document.createElement('div');
        banner.id = 'cybershield-suspicious-banner';
        banner.innerHTML = `
            <div class="cybershield-banner-content">
                <div class="cybershield-banner-icon">⚠️</div>
                <div class="cybershield-banner-text">
                    <strong>CyberShield Warning:</strong> This website appears suspicious (Risk: ${result.risk_score}/100)
                </div>
                <button class="cybershield-banner-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
            <style>
                #cybershield-suspicious-banner {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    background: linear-gradient(90deg, #ffaa00, #ff8800);
                    color: #000;
                    z-index: 999998;
                    font-family: 'Segoe UI', sans-serif;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
                }
                
                .cybershield-banner-content {
                    display: flex;
                    align-items: center;
                    padding: 12px 20px;
                    max-width: 1200px;
                    margin: 0 auto;
                }
                
                .cybershield-banner-icon {
                    font-size: 20px;
                    margin-right: 10px;
                }
                
                .cybershield-banner-text {
                    flex: 1;
                    font-weight: 500;
                }
                
                .cybershield-banner-close {
                    background: none;
                    border: none;
                    font-size: 20px;
                    font-weight: bold;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .cybershield-banner-close:hover {
                    background: rgba(0, 0, 0, 0.1);
                }
            </style>
        `;

        document.body.insertBefore(banner, document.body.firstChild);

        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (banner.parentNode) {
                banner.remove();
            }
        }, 10000);
    }

    prefillReportForm(url) {
        // Try to prefill report form if on the CyberShield site
        const urlInput = document.getElementById('reportUrl');
        if (urlInput) {
            urlInput.value = url;
        }
    }
}

// Initialize content script
new CyberShieldContent();