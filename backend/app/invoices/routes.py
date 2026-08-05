from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from pydantic import ValidationError
from app.database.db import get_db
from app.invoices.models import InvoiceCreate, Invoice, InvoiceUpdate
from datetime import datetime

invoices_bp = Blueprint('invoices', __name__)

@invoices_bp.route('/', methods=['POST'])
@jwt_required()
def create_invoice():
    try:
        data = request.get_json()
        
        # Validate input with Pydantic model
        invoice_data = InvoiceCreate(**data)
        
        db = get_db()
        
        # Create invoice
        invoice = {
            'entity_id': invoice_data.entity_id,
            'invoice_number': invoice_data.invoice_number,
            'amount': invoice_data.amount,
            'currency': invoice_data.currency,
            'issue_date': invoice_data.issue_date,
            'due_date': invoice_data.due_date,
            'status': invoice_data.status,
            'created_at': datetime.utcnow()
        }
        
        result = db.invoices.insert_one(invoice)
        
        return jsonify({
            'message': 'Invoice created successfully',
            'invoice': {
                'id': str(result.inserted_id),
                'entity_id': invoice['entity_id'],
                'invoice_number': invoice['invoice_number'],
                'amount': invoice['amount'],
                'currency': invoice['currency'],
                'issue_date': invoice['issue_date'],
                'due_date': invoice['due_date'],
                'status': invoice['status'],
                'created_at': invoice['created_at']
            }
        }), 201
        
    except ValidationError as e:
        return jsonify({'error': 'Validation error', 'details': e.errors()}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@invoices_bp.route('/', methods=['GET'])
@jwt_required()
def get_invoices():
    try:
        db = get_db()
        
        # Get query parameters
        entity_id = request.args.get('entity_id')
        status = request.args.get('status')
        
        # Build filter
        filter_query = {}
        if entity_id:
            filter_query['entity_id'] = entity_id
        if status:
            filter_query['status'] = status
            
        invoices = list(db.invoices.find(filter_query))
        
        return jsonify({
            'invoices': [
                {
                    'id': str(invoice['_id']),
                    'entity_id': invoice['entity_id'],
                    'invoice_number': invoice['invoice_number'],
                    'amount': invoice['amount'],
                    'currency': invoice['currency'],
                    'issue_date': invoice['issue_date'],
                    'due_date': invoice['due_date'],
                    'status': invoice['status'],
                    'created_at': invoice['created_at']
                } for invoice in invoices
            ]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@invoices_bp.route('/<invoice_id>', methods=['PATCH'])
@jwt_required()
def update_invoice(invoice_id):
    try:
        data = request.get_json()
        
        # Validate input with Pydantic model
        update_data = InvoiceUpdate(**data)
        
        db = get_db()
        
        # Update invoice
        result = db.invoices.update_one(
            {'_id': invoice_id},
            {'$set': {'status': update_data.status}}
        )
        
        if result.matched_count == 0:
            return jsonify({'error': 'Invoice not found'}), 404
        
        return jsonify({
            'message': 'Invoice updated successfully',
            'invoice': {
                'id': invoice_id,
                'status': update_data.status
            }
        }), 200
        
    except ValidationError as e:
        return jsonify({'error': 'Validation error', 'details': e.errors()}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500