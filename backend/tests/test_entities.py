import pytest
from app.main import create_app
from app.database.db import get_db
from app.auth.auth_utils import hash_password, verify_password, encrypt_trn, decrypt_trn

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

def test_entity_encryption():
    """Test TRN encryption/decryption"""
    trn = "123-456-789"
    encrypted = encrypt_trn(trn)
    decrypted = decrypt_trn(encrypted)
    assert trn == decrypted

def test_create_entity(client):
    """Test creating an entity"""
    # First signup and login to get a token
    client.post('/api/auth/signup', 
                json={'email': 'entity@test.com', 'password': 'password123'})
    
    login_response = client.post('/api/auth/login', 
                                json={'email': 'entity@test.com', 'password': 'password123'})
    
    token = login_response.get_json()['access_token']
    
    # Create entity with auth header
    response = client.post('/api/entities/', 
                          json={'name': 'Test Entity', 'trn': '123-456-789'},
                          headers={'Authorization': f'Bearer {token}'})
    
    assert response.status_code == 201
    data = response.get_json()
    assert 'message' in data
    assert 'entity' in data
    assert data['entity']['name'] == 'Test Entity'