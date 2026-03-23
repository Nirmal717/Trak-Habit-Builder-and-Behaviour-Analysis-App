from flask import Blueprint, request, jsonify, current_app, g
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from database import get_db
import mysql.connector

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'user') # 'user' or 'mentor'

    if not username or not email or not password:
        return jsonify({"msg": "Missing required fields"}), 400

    db = get_db()
    cursor = g.cursor
    
    password_hash = generate_password_hash(password)

    try:
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (%s, %s, %s, %s)",
            (username, email, password_hash, role)
        )
        db.commit()
        return jsonify({"msg": "User registered successfully"}), 201
    except mysql.connector.Error as err:
        if err.errno == 1062: # Duplicate entry
            return jsonify({"msg": "Username or email already exists"}), 409
        return jsonify({"msg": f"Database error: {err}"}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"msg": "Missing username or password"}), 400

    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT * FROM users WHERE username = %s", (username,))
    user = cursor.fetchone()

    if user and check_password_hash(user['password_hash'], password):
        # Identity must be a string for JWT
        access_token = create_access_token(identity=str(user['id']))
        return jsonify(access_token=access_token, user={"id": user['id'], "username": user['username'], "role": user['role']}), 200
    
    return jsonify({"msg": "Invalid credentials"}), 401

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("SELECT id, username, email, role FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    
    if user:
        return jsonify(user), 200
    return jsonify({"msg": "User not found"}), 404
