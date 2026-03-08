#!/usr/bin/env python3
"""
CyberShield - Smart Phishing URL Detector
Run script with enhanced features
"""

import os
import sys
from app import app

def check_dependencies():
    """Check if all required dependencies are installed"""
    required_packages = [
        'flask', 'requests', 'whois', 'sklearn', 'numpy'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print("❌ Missing required packages:")
        for package in missing_packages:
            print(f"   • {package}")
        print("\n📦 Install missing packages with:")
        print("   pip install -r requirements.txt")
        return False
    
    return True

def setup_directories():
    """Ensure all required directories exist"""
    directories = ['data', 'static/css', 'static/js', 'templates']
    
    for directory in directories:
        if not os.path.exists(directory):
            os.makedirs(directory)
            print(f"📁 Created directory: {directory}")

def display_banner():
    """Display application banner"""
    banner = """
    ╔══════════════════════════════════════════════════════════════╗
    ║                    🛡️  CYBERSHIELD  🛡️                      ║
    ║              Smart Phishing URL Detector                     ║
    ║                                                              ║
    ║  🔍 Multi-Layer Detection Engine                             ║
    ║  🧠 AI-Powered Analysis                                      ║
    ║  🌐 Real-time Threat Detection                               ║
    ║  📊 Comprehensive Risk Assessment                            ║
    ╚══════════════════════════════════════════════════════════════╝
    """
    print(banner)

def main():
    """Main application runner"""
    display_banner()
    
    print("🚀 Starting CyberShield...")
    
    # Check dependencies
    print("\n📋 Checking dependencies...")
    if not check_dependencies():
        sys.exit(1)
    print("✅ All dependencies satisfied")
    
    # Setup directories
    print("\n📁 Setting up directories...")
    setup_directories()
    print("✅ Directory structure ready")
    
    # Display startup information
    print("\n🌐 Server Information:")
    print(f"   • Host: localhost")
    print(f"   • Port: 5000")
    print(f"   • URL: http://localhost:5000")
    print(f"   • Debug Mode: {'ON' if app.debug else 'OFF'}")
    
    print("\n🔧 Available Features:")
    print("   • URL Scanning & Analysis")
    print("   • Risk Score Assessment")
    print("   • Phishing Detection")
    print("   • Domain Intelligence")
    print("   • SSL Verification")
    print("   • ML-based Prediction")
    print("   • User Reporting System")
    print("   • Statistics Dashboard")
    
    print("\n📚 API Endpoints:")
    print("   • POST /scan - Analyze URL")
    print("   • POST /report - Submit report")
    print("   • GET /stats - View statistics")
    
    print("\n🛡️ Security Features:")
    print("   • Input validation")
    print("   • XSS protection")
    print("   • Secure data handling")
    
    print("\n" + "="*60)
    print("🚀 Starting Flask application...")
    print("📱 Open http://localhost:5000 in your browser")
    print("🛑 Press Ctrl+C to stop the server")
    print("="*60 + "\n")
    
    try:
        # Run the Flask application
        app.run(
            host='0.0.0.0',
            port=5000,
            debug=True,
            use_reloader=True
        )
    except KeyboardInterrupt:
        print("\n\n🛑 Server stopped by user")
        print("👋 Thank you for using CyberShield!")
    except Exception as e:
        print(f"\n❌ Error starting server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()