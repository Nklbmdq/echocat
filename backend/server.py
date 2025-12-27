from flask import Flask, request, jsonify, session
from flask_socketio import SocketIO, emit, join_room, leave_room
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
# Import the captcha module
from captcha import generate_captcha, verify_captcha, generate_captcha_image
import base64
from io import BytesIO

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///echocat.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Import database models here (same as before)
# ... (User, FriendRequest, Message models)

# Create tables
with app.app_context():
    db.create_all()

# Helper functions
def generate_avatar(username):
    return username[:2].upper()

# Routes
@app.route('/api/captcha', methods=['GET'])
def get_captcha():
    """Generate and return a new CAPTCHA"""
    captcha_id, captcha_text = generate_captcha()
    session['captcha_id'] = captcha_id
    
    # In a real implementation, this would return an actual image
    # For demo purposes, we'll just return the text
    return jsonify({
        'success': True,
        'captcha_id': captcha_id,
        'captcha_text': captcha_text  # In production, don't send this!
    })

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    captcha_input = data.get('captchaInput')
    captcha_id = session.get('captcha_id')
    
    # Validate CAPTCHA
    if not captcha_id or not verify_captcha(captcha_id, captcha_input):
        return jsonify({'success': False, 'message': 'Invalid CAPTCHA'}), 400
    
    # Check if user already exists
    if User.query.filter_by(username=username).first():
        return jsonify({'success': False, 'message': 'Username already taken'}), 400
    
    # Create new user
    user = User(username=username, avatar=generate_avatar(username))
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'Account created successfully'})

# ... (rest of the server.py code remains the same)
