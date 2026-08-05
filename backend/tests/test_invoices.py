import pytest
from app.main import create_app
from app.database.db import get_db
from app.auth.auth_utils import hash_password, verify_password

@pytest.fixture
def app():
    """Create application for testing"""
    app = create_app()
    app.config['TESTING'] = True
    app.config['MONGO_URI'] = 'mongodb://localhost:27017/test_tax_star'
    yield app

@pytest.fixture
def client(app):
    """Create test client"""
    with app.test_client() as client:
        yield client

def test_create_invoice(client):
    """Test creating an invoice"""
    # First signup and login to get a token
    client.post('/api/auth/signup', 
                json={'email': 'invoice@test.com', 'password': 'password123'})
    
    login_response = client.post('/api/auth/login', 
                                json={'email': 'invoice@test.com', 'password': 'password123'})
    
    token = login_response.get_json()['access_token']
    
    # Create entity first (needed for entity_id)
    entity_response = client.post('/api/entities/', 
                                  json={'name': 'Test Entity', 'trn': '123-456-789'},
                                  headers={'Authorization': f'Bearer {token}'})
    
    entity_data = entity_response.get_json()['entity']
    entity_id = entity_data['id']
    
    # Create invoice with auth header
    response = client.post('/api/invoices/', 
                          json={
                              'entity_id': entity_id,
                              'invoice_number': 'INV-001',
                              'amount': 100.0,
                              'currency': 'USD',
                              'issue_date': '2023-01-01T00:00:00Z',
                              'due_date': '2023-01-31T00:00:00Z',
                              'status': 'draft'
                          },
                          headers={'Authorization': f'Bearer {token}'})
    
    assert response.status_code == 201
    data = response.get_json()
    assert 'message' in data
    assert 'invoice' in data
    assert data['invoice']['invoice_number'] == 'INV-001'