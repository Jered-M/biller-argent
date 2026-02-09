"""
Serveur Local propulsé par Google Gemini Vision
Reconnaissance de billets ultra-précise via API - Nécessite Internet
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
from PIL import Image
import io
import traceback

app = Flask(__name__)
CORS(app)

# 🔑 TA CLÉ API GEMINI
GEMINI_API_KEY = "AIzaSyAIw04MYZJ82Q0vOPhpfG9hDzBlyl5Cp4I"

# Configuration Gemini
try:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-1.5-flash')
    print("✅ Serveur Gemini prêt (Modèle: gemini-1.5-flash)")
except Exception as e:
    print(f"❌ Erreur config Gemini: {e}")

# Labels officiels
VALID_LABELS = [
    "100 CDF", "50 CDF", "200 CDF", "500 CDF", "1000 CDF", 
    "5000 CDF", "10000 CDF", "20000 CDF",
    "100 USD", "50 USD", "20 USD", "10 USD", "5 USD", "1 USD"
]

def find_best_match(text):
    text = text.upper()
    for label in VALID_LABELS:
        if label in text:
            return label
    return "Inconnu"

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'mode': 'gemini-vision'})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'Aucun fichier'}), 400
        
        file = request.files['file']
        image_bytes = file.read()
        
        # 💾 SAUVEGARDE DE TEST (pour voir si le fichier est corrompu)
        os.makedirs('debug_uploads', exist_ok=True)
        with open('debug_uploads/last_request.jpg', 'wb') as f:
            f.write(image_bytes)
            
        print(f"📸 Image capturée dans debug_uploads/last_request.jpg ({len(image_bytes)} bytes)")
        
        image_pil = Image.open(io.BytesIO(image_bytes))
        print("🔍 Envoi à Gemini...")

        
        # 🧠 Intelligence Gemini
        prompt = (
            "Identify this bank note. Look for the value and currency. "
            "Reply with 'Value Currency' (example: 1000 CDF or 100 USD). "
            "Currencies: CDF (Congolese Franc) or USD."
        )
        
        response = model.generate_content([prompt, image_pil])
        raw_result = response.text.strip()
        
        final_result = find_best_match(raw_result)
        print(f"💎 Gemini dit: '{raw_result}' -> Final: {final_result}")
        
        return jsonify({
            'result': final_result,
            'confidence': 1.0,
            'raw_text': raw_result,
            'mode': 'gemini-vision'
        })
        
    except Exception as e:
        err = traceback.format_exc()
        print(f"❌ ERREUR:\n{err}")
        # On renvoie l'erreur complète au téléphone pour qu'on puisse la lire ici
        return jsonify({'error': str(e), 'trace': err}), 500

if __name__ == '__main__':
    print("🚀 Serveur Gemini démarré sur http://0.0.0.0:5000")
    app.run(host='0.0.0.0', port=5000, debug=False)
