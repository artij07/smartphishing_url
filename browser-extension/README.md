# 🛡️ CyberShield Browser Extension

Real-time phishing protection for your browser. This extension works with the CyberShield phishing detection system to provide instant warnings about malicious websites.

## 🚀 Features

- **Real-time Protection**: Automatically scans websites as you browse
- **Instant Warnings**: Immediate alerts for phishing websites
- **Risk Assessment**: Visual risk indicators in the browser
- **One-click Reporting**: Easy phishing website reporting
- **Context Menu Integration**: Right-click to scan links
- **Smart Caching**: Efficient scanning with result caching
- **Customizable Settings**: Configure protection levels

## 📦 Installation

### For Chrome/Edge (Chromium-based browsers)

1. **Download the Extension**
   - Download or clone the `browser-extension` folder
   - Make sure the CyberShield server is running on `http://localhost:5000`

2. **Load in Developer Mode**
   - Open Chrome/Edge and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the `browser-extension` folder

3. **Grant Permissions**
   - The extension will request permissions for:
     - Active tab access (to scan current page)
     - Storage (to cache scan results)
     - Notifications (to show alerts)

### For Firefox

1. **Temporary Installation**
   - Open Firefox and go to `about:debugging`
   - Click "This Firefox"
   - Click "Load Temporary Add-on"
   - Select the `manifest.json` file

## 🎯 How It Works

### Automatic Protection
- Scans every website you visit in real-time
- Shows risk indicators in the extension badge
- Displays warnings for dangerous sites

### Manual Scanning
- Click the extension icon to see detailed analysis
- Right-click any link to scan it before clicking
- View comprehensive risk reports

### Warning System
- **🚨 Red Badge**: Phishing website detected
- **⚠️ Yellow Badge**: Suspicious website
- **✅ Green Badge**: Safe website

## 🔧 Configuration

### Auto-Protection Settings
The extension automatically protects you, but you can customize:

- **Auto-scan**: Enable/disable automatic website scanning
- **Warning Level**: Set minimum risk score for warnings
- **Notifications**: Enable/disable desktop notifications

### Server Configuration
Make sure the CyberShield server is running:
```bash
cd smartphishingurl
python run.py
```

The extension connects to `http://localhost:5000` by default.

## 🛡️ Protection Features

### Phishing Detection
- **Blacklist Checking**: Known phishing domains
- **Heuristic Analysis**: Suspicious URL patterns
- **Domain Intelligence**: Age and registration data
- **SSL Verification**: Certificate validation
- **ML Prediction**: AI-powered risk assessment

### User Interface
- **Popup Dashboard**: Quick site analysis
- **Warning Overlays**: Full-screen phishing alerts
- **Notification Banners**: Subtle suspicious site warnings
- **Context Menus**: Right-click scanning options

## 📱 Usage Examples

### Automatic Protection
1. Visit any website
2. Extension automatically scans the URL
3. Badge shows risk level (🚨/⚠️/✅)
4. Warnings appear for dangerous sites

### Manual Scanning
1. Click the CyberShield extension icon
2. View detailed risk analysis
3. See specific warnings and recommendations
4. Report suspicious sites with one click

### Link Scanning
1. Right-click any link on a webpage
2. Select "🛡️ Scan with CyberShield"
3. View results before clicking the link

## 🚨 Warning Types

### High-Risk Phishing Alert
- Full-screen overlay blocks the page
- Shows detailed risk analysis
- Provides safety recommendations
- Options to go back or report the site

### Suspicious Site Banner
- Top banner notification
- Shows risk score
- Less intrusive than phishing alert
- Auto-dismisses after 10 seconds

### Badge Indicators
- **🚨**: High risk (70+ score)
- **⚠️**: Medium risk (40-69 score)
- **✅**: Low risk (0-39 score)

## 🔒 Privacy & Security

### Data Handling
- **No Personal Data**: Extension doesn't collect personal information
- **Local Processing**: Risk analysis done on your machine
- **Secure Communication**: HTTPS connections to scan server
- **Minimal Permissions**: Only requests necessary permissions

### Caching
- Scan results cached for 30 minutes
- Reduces server load and improves performance
- Cache automatically cleared on browser restart

## 🛠️ Development

### File Structure
```
browser-extension/
├── manifest.json       # Extension configuration
├── popup.html         # Extension popup interface
├── popup.js           # Popup functionality
├── content.js         # Page content interaction
├── background.js      # Background service worker
├── icons/             # Extension icons
└── README.md          # This file
```

### API Integration
The extension communicates with the CyberShield server:

- **POST /scan**: Analyze URLs
- **POST /report**: Submit phishing reports
- **GET /stats**: Retrieve statistics

### Customization
You can modify the extension:

1. **Change Server URL**: Update `apiUrl` in JavaScript files
2. **Adjust Warning Thresholds**: Modify risk score limits
3. **Customize UI**: Edit HTML/CSS in popup.html
4. **Add Features**: Extend JavaScript functionality

## 🐛 Troubleshooting

### Common Issues

**Extension not working:**
- Make sure CyberShield server is running
- Check browser console for errors
- Verify extension permissions are granted

**No warnings showing:**
- Check if auto-protection is enabled
- Verify server connection in popup
- Test with known phishing URLs

**Badge not updating:**
- Refresh the page
- Check extension permissions
- Restart browser if needed

### Debug Mode
Enable debug logging:
1. Open browser developer tools
2. Go to Console tab
3. Look for CyberShield messages

## 🔮 Future Features

- [ ] Whitelist management
- [ ] Custom risk thresholds
- [ ] Offline protection mode
- [ ] Multi-language support
- [ ] Advanced reporting features
- [ ] Integration with security tools

## 📞 Support

For issues or feature requests:
1. Check the main CyberShield documentation
2. Verify server is running correctly
3. Check browser compatibility
4. Report bugs with console logs

## ⚠️ Disclaimer

This extension is for educational and security research purposes. Always exercise caution when browsing the internet and verify suspicious sites through multiple sources.

---

**Stay Protected Online! 🛡️**