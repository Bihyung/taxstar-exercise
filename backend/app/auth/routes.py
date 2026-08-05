from flask import Blueprint, request, jsonify
from pydantic import ValidationError
from app.auth.auth_utils import hash_password, verify_password, create_access_token
from app.database.db import get_db
from datetime import datetime

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        
        # Validate input with Pydantic model
        # Note: This is a simplified validation. In a real implementation, 
        # you would define proper Pydantic models for validation.
        
        if not data or 'email' not in data or 'password' not in data:
            return jsonify({'error': 'Email and password are required'}), 400
        
        db = get_db()
        
        # Check if user already exists
        if db.users.find_one({'email': data['email']}):
            return jsonify({'error': 'User already exists'}), 409
        
        # Hash password
        hashed_password = hash_password(data['password'])
        
        # Create user
        user = {
            'email': data['email'],
            'password': hashed_password,
            'created_at': datetime.utcnow()
        }
        
        result = db.users.insert_one(user)
        
        return jsonify({
            'message': 'User created successfully',
            'user_id': str(result.inserted_id)
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data or 'email' not in data or 'password' not in data:
            return jsonify({'error': 'Email and password are required'}), 400
        
        db = get_db()
        
        # Find user
        user = db.users.find_one({'email': data['email']})
        
        if not user or not verify_password(data['password'], user['password']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Create access token
        access_token = create_access_token(user['_id'], user['email'])
        
        return jsonify({
            'access_token': access_token,
            'user': {
                'id': str(user['_id']),
                'email': user['email']
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500