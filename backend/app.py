from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from database import init_db
from dotenv import load_dotenv
import os

load_dotenv()
print(f"DEBUG: GEMINI_API_KEY present: {bool(os.environ.get('GEMINI_API_KEY'))}")


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)
    JWTManager(app)
    init_db(app)

    # Blueprints
    from routes.auth import auth_bp
    from routes.habits import habits_bp
    from routes.analytics import analytics_bp
    from routes.quotes import quotes_bp
    from routes.suggestions import suggestions_bp
    from routes.strategies import strategies_bp
    from routes.auditor import auditor_bp
    from routes.achievements import achievements_bp
    from routes.social import social_bp
    from routes.mentor import mentor_bp
    
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(habits_bp, url_prefix='/habits')
    app.register_blueprint(analytics_bp, url_prefix='/analytics')
    app.register_blueprint(quotes_bp, url_prefix='/quotes')
    app.register_blueprint(suggestions_bp, url_prefix='/suggestions')
    app.register_blueprint(strategies_bp, url_prefix='/strategies')
    app.register_blueprint(auditor_bp, url_prefix='/auditor')
    app.register_blueprint(achievements_bp, url_prefix='/achievements')
    app.register_blueprint(social_bp, url_prefix='/social')
    app.register_blueprint(mentor_bp, url_prefix='/mentor')

    @app.route('/')
    def home():
        return jsonify({"message": "Habit Builder API is running!", "version": "2.0"})

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
