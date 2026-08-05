from cryptography.fernet import Fernet
from werkzeug.security import generate_password_hash, check_password_hash
import os

def hash_password(password):
    """Hash a password for storing."""
    return generate_password_hash(password)

def verify_password(password, hashed_password):
    """Verify a password against its hash."""
    return check_password_hash(hashed_password, password)

def create_access_token(user_id, email):
    """Create a JWT access token using Flask-JWT-Extended"""
    # In a real implementation, you would use Flask-JWT-Extended properly
    # This is a placeholder for demonstration purposes
    return f"access_token_for_{user_id}_{email}"

# For encryption of TRN field
def get_encryption_key():
    """Get the encryption key (in production, this should be from environment variables)"""
    key = os.getenv('ENCRYPTION_KEY')
    if not key:
        # In case no env var is set, raise an error for security
        raise ValueError("ENCRYPTION_KEY environment variable is required")
    return key.encode()

def encrypt_trn(trn):
    """Encrypt a tax registration number"""
    key = get_encryption_key()
    f = Fernet(key)
    encrypted_trn = f.encrypt(trn.encode())
    return encrypted_trn.decode()

def decrypt_trn(encrypted_trn):
    """Decrypt a tax registration number"""
    key = get_encryption_key()
    f = Fernet(key)
    decrypted_trn = f.decrypt(encrypted_trn.encode())
    return decrypted_trn.decode()
