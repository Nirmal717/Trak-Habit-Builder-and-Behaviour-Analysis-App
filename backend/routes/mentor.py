from flask import Blueprint, request, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
import mysql.connector

mentor_bp = Blueprint('mentor', __name__)

@mentor_bp.route('/list', methods=['GET'])
@jwt_required()
def get_mentors():
    """Returns a list of all available mentors, and the current user's connection status with them."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        SELECT u.id, u.username, u.email, mc.status as connection_status
        FROM users u
        LEFT JOIN mentor_connections mc ON u.id = mc.mentor_id AND mc.mentee_id = %s
        WHERE u.role = 'mentor'
    """, (user_id,))
    mentors = cursor.fetchall()
    return jsonify(mentors), 200

@mentor_bp.route('/search', methods=['GET'])
@jwt_required()
def search_mentors():
    """Search mentors by username or email."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    query = request.args.get('q', '').strip()
    
    base_query = """
        SELECT u.id, u.username, u.email, mc.status as connection_status
        FROM users u
        LEFT JOIN mentor_connections mc ON u.id = mc.mentor_id AND mc.mentee_id = %s
        WHERE u.role = 'mentor'
    """
    
    if not query:
        cursor.execute(base_query, (user_id,))
    else:
        like = f'%{query}%'
        cursor.execute(base_query + " AND (u.username LIKE %s OR u.email LIKE %s)", (user_id, like, like))
    mentors = cursor.fetchall()
    return jsonify(mentors), 200

@mentor_bp.route('/my-mentor', methods=['GET'])
@jwt_required()
def get_my_mentor():
    """Mentee checks their accepted mentor connection."""
    mentee_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    cursor.execute("""
        SELECT u.id, u.username, mc.status, mc.created_at
        FROM mentor_connections mc
        JOIN users u ON mc.mentor_id = u.id
        WHERE mc.mentee_id = %s AND mc.status = 'accepted'
        ORDER BY mc.created_at DESC LIMIT 1
    """, (mentee_id,))
    mentor = cursor.fetchone()
    if mentor:
        return jsonify(mentor), 200
    return jsonify(None), 200

@mentor_bp.route('/request/<int:mentor_id>', methods=['POST'])
@jwt_required()
def request_mentor(mentor_id):
    """Mentee requests connection with a mentor."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    # Verify mentor exists
    cursor.execute("SELECT id FROM users WHERE id = %s AND role = 'mentor'", (mentor_id,))
    if not cursor.fetchone():
        return jsonify({"msg": "Mentor not found"}), 404
        
    try:
        cursor.execute(
            "INSERT INTO mentor_connections (mentor_id, mentee_id, status) VALUES (%s, %s, 'pending')",
            (mentor_id, user_id)
        )
        db.commit()
        return jsonify({"msg": "Request sent successfully"}), 201
    except mysql.connector.Error as err:
        if err.errno == 1062:
            return jsonify({"msg": "Connection or request already exists"}), 409
        return jsonify({"msg": str(err)}), 500

@mentor_bp.route('/requests', methods=['GET'])
@jwt_required()
def get_requests():
    """Mentor views pending connection requests."""
    mentor_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    # Verify role
    cursor.execute("SELECT role FROM users WHERE id = %s", (mentor_id,))
    user = cursor.fetchone()
    if not user or user['role'] != 'mentor':
        return jsonify({"msg": "Unauthorized"}), 403
        
    cursor.execute("""
        SELECT mc.id, mc.mentee_id, u.username as mentee_username, mc.created_at
        FROM mentor_connections mc
        JOIN users u ON mc.mentee_id = u.id
        WHERE mc.mentor_id = %s AND mc.status = 'pending'
    """, (mentor_id,))
    
    requests = cursor.fetchall()
    return jsonify(requests), 200

@mentor_bp.route('/respond/<int:connection_id>', methods=['PUT'])
@jwt_required()
def respond_request(connection_id):
    """Mentor accepts or rejects a request."""
    mentor_id = get_jwt_identity()
    data = request.get_json()
    status = data.get('status')
    
    if status not in ['accepted', 'rejected']:
        return jsonify({"msg": "Invalid status"}), 400
        
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        UPDATE mentor_connections 
        SET status = %s 
        WHERE id = %s AND mentor_id = %s AND status = 'pending'
    """, (status, connection_id, mentor_id))
    
    if cursor.rowcount == 0:
        return jsonify({"msg": "Request not found or already processed"}), 404
        
    db.commit()
    return jsonify({"msg": f"Request {status}"}), 200

@mentor_bp.route('/mentees', methods=['GET'])
@jwt_required()
def get_mentees():
    """Mentor views their accepted mentees and basic stats."""
    mentor_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        SELECT u.id, u.username,
               COUNT(DISTINCT h.id) as active_habits,
               SUM(h.streak) as total_streak
        FROM mentor_connections mc
        JOIN users u ON mc.mentee_id = u.id
        LEFT JOIN habits h ON u.id = h.user_id AND h.active = TRUE
        WHERE mc.mentor_id = %s AND mc.status = 'accepted'
        GROUP BY u.id
    """, (mentor_id,))
    
    mentees = cursor.fetchall()
    
    # Sanitize nulls
    for m in mentees:
        m['active_habits'] = m['active_habits'] or 0
        m['total_streak'] = int(m['total_streak'] or 0)
        
    return jsonify(mentees), 200

@mentor_bp.route('/assess/<int:mentee_id>', methods=['POST'])
@jwt_required()
def assess_mentee(mentee_id):
    """Mentor posts an assessment for a mentee."""
    mentor_id = get_jwt_identity()
    data = request.get_json()
    message = data.get('message')
    
    if not message:
        return jsonify({"msg": "Message is required"}), 400
        
    db = get_db()
    cursor = g.cursor
    
    # Verify they are connected
    cursor.execute("""
        SELECT id FROM mentor_connections 
        WHERE mentor_id = %s AND mentee_id = %s AND status = 'accepted'
    """, (mentor_id, mentee_id))
    
    if not cursor.fetchone():
        return jsonify({"msg": "Not authorized to assess this user"}), 403
        
    cursor.execute(
        "INSERT INTO assessments (mentor_id, mentee_id, message) VALUES (%s, %s, %s)",
        (mentor_id, mentee_id, message)
    )
    db.commit()
    return jsonify({"msg": "Assessment submitted"}), 201

@mentor_bp.route('/assessments', methods=['GET'])
@jwt_required()
def get_assessments():
    """Mentee views assessments they have received."""
    mentee_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        SELECT a.id, a.message, a.created_at, u.username as mentor_username
        FROM assessments a
        JOIN users u ON a.mentor_id = u.id
        WHERE a.mentee_id = %s
        ORDER BY a.created_at DESC
    """, (mentee_id,))
    
    assessments = cursor.fetchall()
    return jsonify(assessments), 200

@mentor_bp.route('/mentee-progress/<int:mentee_id>', methods=['GET'])
@jwt_required()
def get_mentee_progress(mentee_id):
    """Mentor views detailed habits and progress of a mentee."""
    mentor_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    # Verify connection
    cursor.execute("""
        SELECT id FROM mentor_connections
        WHERE mentor_id = %s AND mentee_id = %s AND status = 'accepted'
    """, (mentor_id, mentee_id))
    if not cursor.fetchone():
        return jsonify({"msg": "Not authorized"}), 403

    cursor.execute("""
        SELECT h.id, h.name, h.category, h.streak, h.difficulty,
               COUNT(CASE WHEN hl.status = 'completed' THEN 1 END) as completed_count,
               COUNT(hl.id) as total_logs
        FROM habits h
        LEFT JOIN habit_logs hl ON h.id = hl.habit_id
        WHERE h.user_id = %s AND h.active = TRUE
        GROUP BY h.id
    """, (mentee_id,))
    habits = cursor.fetchall()
    for h in habits:
        tc = h['total_logs'] or 0
        cc = h['completed_count'] or 0
        h['completion_rate'] = round((cc / tc * 100) if tc > 0 else 0)
    return jsonify(habits), 200

@mentor_bp.route('/alerts', methods=['GET'])
@jwt_required()
def get_alerts():
    """Returns manual active alerts for the user without needing a dedicated notifications table."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    alerts = []
    
    # 1. As Mentor: Pending Requests
    cursor.execute("SELECT role FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    if user and user['role'] == 'mentor':
        cursor.execute("SELECT COUNT(*) as count FROM mentor_connections WHERE mentor_id = %s AND status = 'pending'", (user_id,))
        pending = cursor.fetchone()['count']
        if pending > 0:
            alerts.append({
                "id": "pending_requests",
                "title": "Pending Requests",
                "message": f"You have {pending} pending mentorship request(s) waiting for review.",
                "link": "/mentor-dashboard"
            })
            
    # 2. As Mentee: Latest Assessment 
    cursor.execute("""
        SELECT a.created_at, a.id, u.username as mentor_name
        FROM assessments a
        JOIN users u ON a.mentor_id = u.id
        WHERE a.mentee_id = %s
        ORDER BY a.created_at DESC LIMIT 1
    """, (user_id,))
    assessment = cursor.fetchone()
    if assessment:
        alerts.append({
            "id": f"assessment_{assessment['id']}",
            "title": "Mentor Feedback",
            "message": f"Your mentor {assessment['mentor_name']} recently reviewed your progress.",
            "link": "/mentors",
            "timestamp": str(assessment['created_at'])
        })
        
    # 3. As Mentee: Connection Responses
    cursor.execute("""
        SELECT u.username as mentor_name, mc.status, mc.created_at
        FROM mentor_connections mc
        JOIN users u ON mc.mentor_id = u.id
        WHERE mc.mentee_id = %s
        ORDER BY mc.id DESC LIMIT 1
    """, (user_id,))
    conn = cursor.fetchone()
    if conn and conn['status'] != 'pending':
        message = f"{conn['mentor_name']} has accepted your mentorship request!" if conn['status'] == 'accepted' else f"Your request to {conn['mentor_name']} was {conn['status']}."
        alerts.append({
            "id": f"connection_{conn['status']}_{conn['mentor_name']}",
            "title": "Mentorship Update",
            "message": message,
            "link": "/mentors",
            "timestamp": str(conn['created_at'])
        })
        
    return jsonify(alerts), 200
