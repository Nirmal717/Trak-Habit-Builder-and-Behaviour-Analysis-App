from flask import Blueprint, jsonify, g
from flask_jwt_extended import jwt_required
from database import get_db

social_bp = Blueprint('social', __name__)

@social_bp.route('/leaderboard', methods=['GET'])
@jwt_required()
def get_leaderboard():
    db = get_db()
    cursor = g.cursor
    
    # Calculate a score based on total active habits and streak
    query = """
    SELECT 
        u.id, 
        u.username, 
        COUNT(DISTINCT h.id) as active_habits,
        SUM(h.streak) as total_streak
    FROM users u
    LEFT JOIN habits h ON u.id = h.user_id AND h.active = TRUE
    WHERE u.role = 'user'
    GROUP BY u.id
    ORDER BY total_streak DESC, active_habits DESC
    LIMIT 50
    """
    cursor.execute(query)
    leaderboard = cursor.fetchall()
    
    result = []
    for index, row in enumerate(leaderboard):
        result.append({
            "rank": index + 1,
            "id": row['id'],
            "username": row['username'],
            "active_habits": row['active_habits'] or 0,
            "total_streak": int(row['total_streak'] or 0)
        })
        
    return jsonify(result), 200
