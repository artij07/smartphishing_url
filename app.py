from flask import Flask, render_template, request, jsonify
from phishing_detector import PhishingDetector
import json

app = Flask(__name__)
detector = PhishingDetector()

@app.route('/')
def index():
    return render_template('professional.html')

@app.route('/classic')
def classic():
    return render_template('index.html')

@app.route('/scan', methods=['POST'])
def scan_url():
    data = request.get_json()
    url = data.get('url', '')
    
    if not url:
        return jsonify({'error': 'URL is required'}), 400
    
    result = detector.analyze_url(url)
    return jsonify(result)

@app.route('/report', methods=['POST'])
def report_phishing():
    data = request.get_json()
    detector.save_report(data)
    return jsonify({'success': True, 'message': 'Report submitted successfully'})

@app.route('/stats')
def get_stats():
    stats = detector.get_statistics()
    return jsonify(stats)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
