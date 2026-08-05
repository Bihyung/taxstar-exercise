from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from pydantic import ValidationError
from app.database.db import get_db
from app.entities.models import EntityCreate, Entity, EntityUpdate
from app.auth.auth_utils import encrypt_trn, decrypt_trn
from datetime import datetime

entities_bp = Blueprint('entities', __name__)

@entities_bp.route('/', methods=['POST'])
@jwt_required()
def create_entity():
    try:
        data = request.get_json()
        
        # Validate input with Pydantic model
        entity_data = EntityCreate(**data)
        
        db = get_db()
        
        # Encrypt TRN before storing
        encrypted_trn = encrypt_trn(entity_data.trn)
        
        # Create entity
        entity = {
            'name': entity_data.name,
            'trn': encrypted_trn,
            'created_at': datetime.utcnow()
        }
        
        result = db.entities.insert_one(entity)
        
        return jsonify({
            'message': 'Entity created successfully',
            'entity': {
                'id': str(result.inserted_id),
                'name': entity['name'],
                'trn': entity['trn'],  # This will be the encrypted version
                'created_at': entity['created_at']
            }
        }), 201
        
    except ValidationError as e:
        return jsonify({'error': 'Validation error', 'details': e.errors()}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@entities_bp.route('/', methods=['GET'])
@jwt_required()
def get_entities():
    try:
        db = get_db()
        
        entities = list(db.entities.find())
        
        # Decrypt TRNs for display
        for entity in entities:
            entity['trn'] = decrypt_trn(entity['trn'])
            
        return jsonify({
            'entities': [
                {
                    'id': str(entity['_id']),
                    'name': entity['name'],
                    'trn': entity['trn'],
                    'created_at': entity['created_at']
                } for entity in entities
            ]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500