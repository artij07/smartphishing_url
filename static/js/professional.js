// Smart Phishing URL Detector - Professional Dashboard JavaScript

async function scanURL() {
    const urlInput = document.getElementById('urlInput');
    const scanBtn = document.getElementById('scanBtn');
    const url = urlInput.value.trim();
    
    if (!url) {
        alert('⚠️ Please enter a URL to scan!');
        return;
    }
    
    // Disable button and show loading
    scanBtn.disabled = true;
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>SCANNING...</span>';
    
    document.getElementById('loadingSection').classList.add('show');
    document.getElementById('resultsSection').classList.remove('show');
    
    try {
        const response = await fetch('/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: url })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        displayResults(result);
        
    } catch (error) {
        console.error('Scan error:', error);
        alert(`❌ Error: ${error.message}\n\nPlease ensure the server is running.`);
    } finally {
        scanBtn.disabled = false;
        scanBtn.innerHTML = '<i class="fas fa-search"></i> <span>SCAN URL</span>';
        document.getElementById('loadingSection').classList.remove('show');
    }
}

function displayResults(result) {
    // Show results section
    document.getElementById('resultsSection').classList.add('show');
    
    // Update verdict panel
    updateVerdictPanel(result);
    
    // Update warnings
    updateWarnings(result);
    
    // Update dashboard cards
    updateDashboard(result);
    
    // Update explanation
    updateExplanation(result);
    
    // Show safety tips if phishing
    if (result.status === 'phishing' || result.risk_score >= 70) {
        document.getElementById('tipsPanel').style.display = 'block';
    } else {
        document.getElementById('tipsPanel').style.display = 'none';
    }
    
    // Scroll to results
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
}

function updateVerdictPanel(result) {
    const panel = document.getElementById('verdictPanel');
    const riskCircle = document.getElementById('riskCircle');
    const riskScoreValue = document.getElementById('riskScoreValue');
    const verdictStatus = document.getElementById('verdictStatus');
    const verdictURL = document.getElementById('verdictURL');
    const confidenceFill = document.getElementById('confidenceFill');
    const confidenceText = document.getElementById('confidenceText');
    
    // Update risk score with animation
    animateValue(riskScoreValue, 0, result.risk_score, 1000);
    
    // Update risk circle color
    const progress = (result.risk_score / 100) * 360;
    let color = '#00ff41';
    if (result.risk_score >= 70) color = '#ff0040';
    else if (result.risk_score >= 40) color = '#ffaa00';
    
    riskCircle.style.background = `conic-gradient(
        ${color} 0deg,
        ${color} ${progress}deg,
        #333 ${progress}deg,
        #333 360deg
    )`;
    
    // Update verdict status
    verdictStatus.textContent = result.status.toUpperCase();
    verdictStatus.className = `verdict-status ${result.status}`;
    
    // Update panel border
    panel.className = `verdict-panel ${result.status}`;
    
    // Update URL
    verdictURL.textContent = result.url;
    
    // Update confidence
    const confidence = result.details?.ml_prediction?.phishing_probability || 0;
    confidenceFill.style.width = confidence + '%';
    confidenceText.textContent = confidence + '%';
    
    if (confidence >= 70) {
        confidenceFill.style.background = 'linear-gradient(90deg, #ff0040, #cc0033)';
    } else if (confidence >= 40) {
        confidenceFill.style.background = 'linear-gradient(90deg, #ffaa00, #cc8800)';
    } else {
        confidenceFill.style.background = 'linear-gradient(90deg, #00ff41, #00cc33)';
    }
}

function updateWarnings(result) {
    const warningsPanel = document.getElementById('warningsPanel');
    const warningsList = document.getElementById('warningsList');
    
    if (result.warnings && result.warnings.length > 0) {
        warningsPanel.style.display = 'block';
        warningsList.innerHTML = result.warnings.map(warning => 
            `<div class="warning-item">
                <i class="fas fa-exclamation-circle"></i> ${warning}
            </div>`
        ).join('');
    } else {
        warningsPanel.style.display = 'none';
    }
}

function updateDashboard(result) {
    const grid = document.getElementById('dashboardGrid');
    grid.innerHTML = '';
    
    // URL Features Card
    const urlFeatures = {
        'URL Length': result.details?.structure?.length || 0,
        'Number of Dots': result.details?.structure?.dots || 0,
        'Number of Hyphens': result.details?.structure?.hyphens || 0,
        'Number of Underscores': result.details?.structure?.underscores || 0,
        'Number of Slashes': result.details?.structure?.slashes || 0,
        'Number of Digits': result.details?.structure?.digits || 0,
        'Question Marks': result.details?.structure?.question_marks || 0,
        'Ampersands': result.details?.structure?.ampersands || 0,
        'Percent Signs': result.details?.structure?.percent_signs || 0,
        'Equals Signs': result.details?.structure?.equals || 0
    };
    addCard(grid, 'URL Features', 'fa-link', urlFeatures, result.risk_score);
    
    // Domain Information Card
    if (result.details?.domain_info) {
        const domainInfo = {
            'Domain Age (days)': result.details.domain_info.age_days || 'Unknown',
            'Created Date': formatDate(result.details.domain_info.created),
            'Expires Date': formatDate(result.details.domain_info.expires),
            'Registrar': result.details.domain_info.registrar || 'Unknown'
        };
        addCard(grid, 'Domain Information', 'fa-globe', domainInfo, result.risk_score);
    }
    
    // Security Checks Card
    const securityChecks = {
        'HTTPS Status': result.url.startsWith('https://') ? '✅ Secure' : '❌ Not Secure',
        'SSL Certificate': result.checks?.ssl || 'Not checked',
        'Blacklist Status': result.checks?.blacklist || 'Not checked',
        'Heuristic Analysis': result.checks?.heuristic?.length > 0 ? 
            `${result.checks.heuristic.length} issues found` : '✅ No issues'
    };
    addCard(grid, 'Security Checks', 'fa-shield-alt', securityChecks, result.risk_score);
    
    // ML Prediction Card
    if (result.details?.ml_prediction) {
        const mlPrediction = {
            'Phishing Probability': result.details.ml_prediction.phishing_probability + '%',
            'AI Prediction': result.details.ml_prediction.prediction.toUpperCase(),
            'Confidence Level': getConfidenceLevel(result.details.ml_prediction.phishing_probability)
        };
        addCard(grid, 'Machine Learning Analysis', 'fa-robot', mlPrediction, result.risk_score);
    }
    
    // Heuristic Analysis Card
    if (result.checks?.heuristic && result.checks.heuristic.length > 0) {
        const heuristicData = {};
        result.checks.heuristic.forEach((check, index) => {
            heuristicData[`Issue ${index + 1}`] = check;
        });
        addCard(grid, 'Heuristic Analysis Details', 'fa-brain', heuristicData, result.risk_score);
    }
    
    // SSL Certificate Details
    if (result.details?.ssl) {
        const sslData = {
            'Common Name': result.details.ssl.subject?.commonName || 'Unknown',
            'Issuer': result.details.ssl.issuer?.organizationName || 'Unknown',
            'Country': result.details.ssl.issuer?.countryName || 'Unknown',
            'Version': result.details.ssl.version || 'Unknown'
        };
        addCard(grid, 'SSL Certificate Details', 'fa-lock', sslData, result.risk_score);
    }
}

function addCard(grid, title, icon, data, riskScore) {
    const card = document.createElement('div');
    card.className = 'dashboard-card';
    
    let content = `
        <div class="card-header">
            <i class="fas ${icon} card-icon"></i>
            <div class="card-title">${title}</div>
        </div>
        <div class="card-content">
    `;
    
    Object.entries(data).forEach(([key, value]) => {
        let valueClass = '';
        let displayValue = value;
        
        // Determine value class based on content
        if (typeof value === 'string') {
            if (value.includes('❌') || value.includes('Not Secure') || value.includes('phishing')) {
                valueClass = 'danger';
            } else if (value.includes('⚠️') || value.includes('suspicious')) {
                valueClass = 'warning';
            }
        } else if (typeof value === 'number') {
            if (key.includes('Length') && value > 75) valueClass = 'warning';
            if (key.includes('Age') && value < 30) valueClass = 'danger';
            if (key.includes('Age') && value < 180) valueClass = 'warning';
        }
        
        content += `
            <div class="param-item">
                <span class="param-label">${key}</span>
                <span class="param-value ${valueClass}">${displayValue}</span>
            </div>
        `;
    });
    
    content += '</div>';
    card.innerHTML = content;
    grid.appendChild(card);
}

function updateExplanation(result) {
    const explanationContent = document.getElementById('explanationContent');
    let reasons = [];
    
    // Analyze risk factors
    if (result.risk_score >= 70) {
        reasons.push({
            negative: true,
            text: `High risk score of ${result.risk_score}/100 indicates strong phishing indicators`
        });
    }
    
    if (result.details?.domain_info?.age_days < 30) {
        reasons.push({
            negative: true,
            text: `Domain is very new (${result.details.domain_info.age_days} days old) - common in phishing attacks`
        });
    } else if (result.details?.domain_info?.age_days < 180) {
        reasons.push({
            negative: true,
            text: `Domain is relatively new (${result.details.domain_info.age_days} days old)`
        });
    } else if (result.details?.domain_info?.age_days > 365) {
        reasons.push({
            negative: false,
            text: `Domain is well-established (${result.details.domain_info.age_days} days old)`
        });
    }
    
    if (!result.url.startsWith('https://')) {
        reasons.push({
            negative: true,
            text: 'Website does not use HTTPS encryption - data transmitted in plain text'
        });
    } else {
        reasons.push({
            negative: false,
            text: 'Website uses HTTPS encryption for secure communication'
        });
    }
    
    if (result.details?.structure?.length > 75) {
        reasons.push({
            negative: true,
            text: `URL is suspiciously long (${result.details.structure.length} characters)`
        });
    }
    
    if (result.checks?.blacklist?.includes('Found in')) {
        reasons.push({
            negative: true,
            text: 'URL found in known phishing database - CRITICAL WARNING'
        });
    } else {
        reasons.push({
            negative: false,
            text: 'URL not found in known phishing databases'
        });
    }
    
    if (result.checks?.heuristic && result.checks.heuristic.length > 0) {
        result.checks.heuristic.forEach(check => {
            reasons.push({
                negative: true,
                text: check
            });
        });
    }
    
    if (result.details?.ml_prediction?.phishing_probability >= 70) {
        reasons.push({
            negative: true,
            text: `AI model predicts ${result.details.ml_prediction.phishing_probability}% probability of phishing`
        });
    } else if (result.details?.ml_prediction?.phishing_probability < 30) {
        reasons.push({
            negative: false,
            text: `AI model predicts low phishing probability (${result.details.ml_prediction.phishing_probability}%)`
        });
    }
    
    // Display reasons
    explanationContent.innerHTML = reasons.map(reason => `
        <div class="reason-item ${reason.negative ? 'negative' : ''}">
            <i class="fas ${reason.negative ? 'fa-times-circle' : 'fa-check-circle'}"></i>
            ${reason.text}
        </div>
    `).join('');
}

function animateValue(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 16);
}

function formatDate(dateString) {
    if (!dateString) return 'Unknown';
    try {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch {
        return dateString;
    }
}

function getConfidenceLevel(probability) {
    if (probability >= 80) return 'Very High';
    if (probability >= 60) return 'High';
    if (probability >= 40) return 'Medium';
    if (probability >= 20) return 'Low';
    return 'Very Low';
}

function testURL(url) {
    document.getElementById('urlInput').value = url;
    scanURL();
}

function clearResults() {
    document.getElementById('urlInput').value = '';
    document.getElementById('resultsSection').classList.remove('show');
    document.getElementById('loadingSection').classList.remove('show');
}

// Enter key support
document.getElementById('urlInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        scanURL();
    }
});

// Initialize
console.log('✅ Smart Phishing URL Detector - Professional Dashboard Loaded');
console.log('🛡️ Ready to scan URLs for phishing threats');