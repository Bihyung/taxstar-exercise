from pymongo import MongoClient
from mongomock import MongoClient as MockMongoClient
import os

# Initialize database connection
client = None
db = None

def connect_db():
    global client, db
    
    # Check if we're running tests
    if os.getenv('TESTING'):
        # Use mock database for testing
        client = MockMongoClient()
    else:
        # Use real MongoDB connection
        mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/')
        client = MongoClient(mongo_uri)
    
    db = client['tax_star_db']
    
def get_db():
    if db is None:
        connect_db()
    return db