import re
import requests
from urllib.parse import urlparse
import whois
from datetime import datetime
import ssl
import socket
import json
import os
from ml_model import MLPhishingDetector

class PhishingDetector:
    def __init__(self):
        self.ml_detector = MLPhishingDetector()
        self.blacklist = self.load_blacklist()
        self.reports_file = 'data/reports.json'
        self.stats_file = 'data/stats.json'
        self.ensure_data_directory()
    
    def ensure_data_directory(self):
        os.makedirs('data', exist_ok=True)
        if not os.path.exists(self.reports_file):
            with open(self.reports_file, 'w') as f:
                json.dump([], f)
        if not os.path.exists(self.stats_file):
            with open(self.stats_file, 'w') as f:
                json.dump({'total_scans': 0, 'phishing_detected': 0, 'safe_urls': 0}, f)
    
    def load_blacklist(self):
        # Load from PhishTank-like database
        blacklist_file = 'data/blacklist.json'
        if os.path.exists(blacklist_file):
            with open(blacklist_file, 'r') as f:
                return json.load(f)
        return []
    
    def analyze_url(self, url):
        """Main analysis function"""
        result = {
            'url': url,
            'timestamp': datetime.now().isoformat(),
            'checks': {},
            'risk_score': 0,
            'status': 'safe',
            'warnings': [],
            'details': {}
        }
        
        # 1. Heuristic Analysis
        heuristic_score = self.heuristic_analysis(url, result)
        
        # 2. Blacklist Check
        blacklist_score = self.blacklist_check(url, result)
        
        # 3. Domain Information
        domain_score = self.domain_analysis(url, result)
        
        # 4. SSL Certificate Check
        ssl_score = self.ssl_check(url, result)
        
        # 5. URL Structure Analysis
        structure_score = self.url_structure_analysis(url, result)
        
        # 6. ML Prediction
        ml_score = self.ml_detector.predict(url, result)
        
        # Calculate final risk score
        result['risk_score'] = min(100, int(
            heuristic_score * 0.25 +
            blacklist_score * 0.30 +
            domain_score * 0.20 +
            ssl_score * 0.10 +
            structure_score * 0.10 +
            ml_score * 0.05
        ))
        
        # Determine status
        if result['risk_score'] >= 70:
            result['status'] = 'phishing'
        elif result['risk_score'] >= 40:
            result['status'] = 'suspicious'
        else:
            result['status'] = 'safe'
        
        self.update_stats(result['status'])
        return result

    
    def heuristic_analysis(self, url, result):
        """Rule-based phishing detection"""
        score = 0
        checks = []
        
        # Check URL length
        if len(url) > 75:
            score += 20
            checks.append('URL too long (>75 chars)')
            result['warnings'].append('Suspicious URL length')
        
        # Check for @ symbol
        if '@' in url:
            score += 25
            checks.append('Contains @ symbol')
            result['warnings'].append('@ symbol detected - possible credential theft')
        
        # Check for IP address
        ip_pattern = r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}'
        if re.search(ip_pattern, url):
            score += 30
            checks.append('IP address in URL')
            result['warnings'].append('Using IP instead of domain name')
        
        # Check for excessive subdomains
        parsed = urlparse(url)
        domain_parts = parsed.netloc.split('.')
        if len(domain_parts) > 4:
            score += 20
            checks.append(f'Too many subdomains ({len(domain_parts)})')
            result['warnings'].append('Excessive subdomain usage')
        
        # Check for hyphens
        if parsed.netloc.count('-') > 2:
            score += 15
            checks.append('Multiple hyphens in domain')
            result['warnings'].append('Suspicious hyphen usage')
        
        # Check for HTTPS
        if not url.startswith('https://'):
            score += 25
            checks.append('No HTTPS encryption')
            result['warnings'].append('Unencrypted connection')
        
        # Check for suspicious keywords
        suspicious_keywords = ['login', 'verify', 'account', 'update', 'secure', 'banking', 
                              'confirm', 'suspend', 'restore', 'click', 'urgent']
        found_keywords = [kw for kw in suspicious_keywords if kw in url.lower()]
        if found_keywords:
            score += len(found_keywords) * 5
            checks.append(f'Suspicious keywords: {", ".join(found_keywords)}')
            result['warnings'].append('Contains phishing-related keywords')
        
        # Check for URL shorteners
        shorteners = ['bit.ly', 'tinyurl', 'goo.gl', 't.co', 'ow.ly']
        if any(short in url for short in shorteners):
            score += 15
            checks.append('URL shortener detected')
            result['warnings'].append('Shortened URL - destination hidden')
        
        result['checks']['heuristic'] = checks
        return score
    
    def blacklist_check(self, url, result):
        """Check against known phishing databases"""
        score = 0
        parsed = urlparse(url)
        domain = parsed.netloc
        
        if domain in self.blacklist or url in self.blacklist:
            score = 100
            result['checks']['blacklist'] = 'Found in phishing database'
            result['warnings'].append('⚠️ CRITICAL: Listed in known phishing database')
        else:
            result['checks']['blacklist'] = 'Not in blacklist'
        
        return score
    
    def domain_analysis(self, url, result):
        """Analyze domain information using WHOIS"""
        score = 0
        parsed = urlparse(url)
        domain = parsed.netloc
        
        try:
            domain_info = whois.whois(domain)
            result['details']['domain_info'] = {}
            
            # Check domain age
            if domain_info.creation_date:
                if isinstance(domain_info.creation_date, list):
                    creation_date = domain_info.creation_date[0]
                else:
                    creation_date = domain_info.creation_date
                
                age_days = (datetime.now() - creation_date).days
                result['details']['domain_info']['age_days'] = age_days
                result['details']['domain_info']['created'] = creation_date.isoformat()
                
                if age_days < 30:
                    score += 40
                    result['warnings'].append(f'Very new domain ({age_days} days old)')
                elif age_days < 180:
                    score += 20
                    result['warnings'].append(f'Recently created domain ({age_days} days old)')
            
            # Check registrar
            if domain_info.registrar:
                result['details']['domain_info']['registrar'] = domain_info.registrar
            
            # Check expiration
            if domain_info.expiration_date:
                if isinstance(domain_info.expiration_date, list):
                    expiry = domain_info.expiration_date[0]
                else:
                    expiry = domain_info.expiration_date
                result['details']['domain_info']['expires'] = expiry.isoformat()
            
            result['checks']['domain'] = 'Domain information retrieved'
            
        except Exception as e:
            score += 30
            result['checks']['domain'] = f'Unable to retrieve domain info: {str(e)}'
            result['warnings'].append('Domain information unavailable')
        
        return score
    
    def ssl_check(self, url, result):
        """Verify SSL certificate"""
        score = 0
        parsed = urlparse(url)
        
        if not url.startswith('https://'):
            score = 50
            result['checks']['ssl'] = 'No SSL certificate (HTTP)'
            result['warnings'].append('No encryption - data transmitted in plain text')
            return score
        
        try:
            hostname = parsed.netloc
            context = ssl.create_default_context()
            with socket.create_connection((hostname, 443), timeout=5) as sock:
                with context.wrap_socket(sock, server_hostname=hostname) as ssock:
                    cert = ssock.getpeercert()
                    
                    result['details']['ssl'] = {
                        'issuer': dict(x[0] for x in cert['issuer']),
                        'subject': dict(x[0] for x in cert['subject']),
                        'version': cert['version']
                    }
                    
                    # Check certificate validity
                    not_after = datetime.strptime(cert['notAfter'], '%b %d %H:%M:%S %Y %Z')
                    if not_after < datetime.now():
                        score += 40
                        result['warnings'].append('SSL certificate expired')
                    
                    result['checks']['ssl'] = 'Valid SSL certificate'
        
        except Exception as e:
            score += 35
            result['checks']['ssl'] = f'SSL verification failed: {str(e)}'
            result['warnings'].append('Invalid or suspicious SSL certificate')
        
        return score
    
    def url_structure_analysis(self, url, result):
        """Deep URL structure analysis"""
        score = 0
        parsed = urlparse(url)
        
        analysis = {
            'length': len(url),
            'dots': url.count('.'),
            'slashes': url.count('/'),
            'question_marks': url.count('?'),
            'equals': url.count('='),
            'ampersands': url.count('&'),
            'hyphens': url.count('-'),
            'underscores': url.count('_'),
            'percent_signs': url.count('%'),
            'digits': sum(c.isdigit() for c in url)
        }
        
        result['details']['structure'] = analysis
        
        # Scoring based on structure
        if analysis['dots'] > 5:
            score += 10
        if analysis['hyphens'] > 3:
            score += 10
        if analysis['percent_signs'] > 3:
            score += 15
            result['warnings'].append('Excessive URL encoding detected')
        if analysis['digits'] > 15:
            score += 10
        
        result['checks']['structure'] = 'URL structure analyzed'
        return score
    
    def save_report(self, report_data):
        """Save user-submitted phishing reports"""
        with open(self.reports_file, 'r') as f:
            reports = json.load(f)
        
        report_data['timestamp'] = datetime.now().isoformat()
        reports.append(report_data)
        
        with open(self.reports_file, 'w') as f:
            json.dump(reports, f, indent=2)
    
    def update_stats(self, status):
        """Update scanning statistics"""
        with open(self.stats_file, 'r') as f:
            stats = json.load(f)
        
        stats['total_scans'] += 1
        if status == 'phishing':
            stats['phishing_detected'] += 1
        elif status == 'safe':
            stats['safe_urls'] += 1
        
        with open(self.stats_file, 'w') as f:
            json.dump(stats, f, indent=2)
    
    def get_statistics(self):
        """Get scanning statistics"""
        with open(self.stats_file, 'r') as f:
            return json.load(f)
