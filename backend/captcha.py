from flask import Flask, send_from_directory, jsonify
import random
import string
import os

app = Flask(__name__)

# Serve static files
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('.', path)

# API routes for CAPTCHA (if you want server-side verification)
active_captchas = {}

def generate_captcha():
    """Generate a random 6-character CAPTCHA string"""
    chars = string.ascii_uppercase + string.digits
    # Remove confusing characters
    chars = chars.replace('0', '').replace('O', '').replace('1', '').replace('I', '')
    return ''.join(random.choice(chars) for _ in range(6))

@app.route('/api/generate_captcha', methods=['GET'])
def api_generate_captcha():
    """API endpoint to generate a new CAPTCHA"""
    captcha_id = ''.join(random.choices(string.ascii_letters + string.digits, k=16))
    captcha_text = generate_captcha()
    active_captchas[captcha_id] = captcha_text
    return jsonify({'captcha_id': captcha_id, 'captcha_text': captcha_text})

@app.route('/api/verify_captcha', methods=['POST'])
def api_verify_captcha():
    """API endpoint to verify CAPTCHA"""
    data = request.get_json()
    captcha_id = data.get('captcha_id')
    user_input = data.get('user_input')
    
    if captcha_id not in active_captchas:
        return jsonify({'success': False, 'message': 'Invalid CAPTCHA session'})
    
    correct_text = active_captchas[captcha_id]
    
    # Clean up
    del active_captchas[captcha_id]
    
    if user_input.upper() == correct_text:
        return jsonify({'success': True, 'message': 'CAPTCHA verified successfully!'})
    else:
        return jsonify({'success': False, 'message': 'Incorrect CAPTCHA. Please try again.'})

if __name__ == '__main__':
    app.run(debug=True)
