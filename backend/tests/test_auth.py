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

def test_signup(client):
    """Test user signup"""
    # Test valid signup
    response = client.post('/api/auth/signup', 
                          json={'email': 'test@example.com', 'password': 'password123'})
    
    assert response.status_code == 201
    data = response.get_json()
    assert 'message' in data
    assert 'user_id' in data

def test_login(client):
    """Test user login"""
    # First signup a user
    client.post('/api/auth/signup', 
                json={'email': 'login@example.com', 'password': 'password123'})
    
    # Then login
    response = client.post('/api/auth/login', 
                          json={'email': 'login@example.com', 'password': 'password123'})
    
    assert response.status_code == 200
    data = response.get_json()
    assert 'access_token' in data
    assert 'user' in data

def test_password_hashing():
    """Test password hashing functions"""
    password = "testpassword"
    hashed = hash_password(password)
    assert verify_password(password, hashed) == True
    assert verify_password("wrongpassword", hashed) == False