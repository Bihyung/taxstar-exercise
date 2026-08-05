from flask import Flask
from flask_jwt_extended import JWTManager
from app.auth.routes import auth_bp
from app.entities.routes import entities_bp
from app.invoices.routes import invoices_bp
from app.database.db import connect_db
import os

def create_app():
    app = Flask(__name__)
    
    # Configure JWT from environment variable
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'tax-star-secret-key')  # In production, use environment variable
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 3600  # 1 hour
    
    jwt = JWTManager(app)
    
    # Connect to database
    connect_db()
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(entities_bp, url_prefix='/api/entities')
    app.register_blueprint(invoices_bp, url_prefix='/api/invoices')
    
    @app.route('/')
    def home():
        return "Tax Star API is running!"
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)