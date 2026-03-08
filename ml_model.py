import re
from urllib.parse import urlparse
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import pickle
import os

class MLPhishingDetector:
    def __init__(self):
        self.model = None
        self.load_or_train_model()
    
    def extract_features(self, url):
        """Extract ML features from URL"""
        parsed = urlparse(url)
        
        features = [
            len(url),                                    # URL length
            url.count('.'),                              # Number of dots
            url.count('-'),                              # Number of hyphens
            url.count('_'),                              # Number of underscores
            url.count('/'),                              # Number of slashes
            url.count('?'),                              # Number of question marks
            url.count('='),                              # Number of equals
            url.count('@'),                              # Number of @ symbols
            url.count('&'),                              # Number of ampersands
            url.count('%'),                              # Number of percent signs
            len(parsed.netloc.split('.')),               # Number of subdomains
            1 if url.startswith('https') else 0,         # HTTPS present
            sum(c.isdigit() for c in url),               # Number of digits
            1 if re.search(r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', url) else 0,  # IP address
            len(parsed.path),                            # Path length
            len(parsed.query),                           # Query length
            1 if parsed.port else 0,                     # Non-standard port
            url.count('//') - 1,                         # Double slashes (excluding protocol)
        ]
        
        return np.array(features).reshape(1, -1)
    
    def load_or_train_model(self):
        """Load pre-trained model or create new one"""
        model_path = 'data/ml_model.pkl'
        
        if os.path.exists(model_path):
            with open(model_path, 'rb') as f:
                self.model = pickle.load(f)
        else:
            # Create and train a basic model with sample data
            self.model = RandomForestClassifier(n_estimators=100, random_state=42)
            # In production, train with real dataset
            # For now, using dummy initialization
            X_dummy = np.random.rand(100, 18)
            y_dummy = np.random.randint(0, 2, 100)
            self.model.fit(X_dummy, y_dummy)
            
            os.makedirs('data', exist_ok=True)
            with open(model_path, 'wb') as f:
                pickle.dump(self.model, f)
    
    def predict(self, url, result):
        """Predict phishing probability using ML"""
        try:
            features = self.extract_features(url)
            prediction = self.model.predict(features)[0]
            probability = self.model.predict_proba(features)[0]
            
            phishing_prob = int(probability[1] * 100)
            
            result['details']['ml_prediction'] = {
                'phishing_probability': phishing_prob,
                'prediction': 'phishing' if prediction == 1 else 'safe'
            }
            
            result['checks']['ml_model'] = f'ML Prediction: {phishing_prob}% phishing probability'
            
            return phishing_prob
        
        except Exception as e:
            result['checks']['ml_model'] = f'ML prediction failed: {str(e)}'
            return 0
