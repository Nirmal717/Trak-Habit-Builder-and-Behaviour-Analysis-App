from flask import Blueprint, request, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
import mysql.connector

notifications_bp = Blueprint('notifications', __name__)

@notifications_bp.route('/', methods=['GET'])
@jwt_required()
def get_notifications():
    """Returns a list of all unread notifications for a user."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        SELECT id, type, title, message, is_read, action_link, created_at
        FROM notifications
        WHERE user_id = %s
        ORDER BY created_at DESC
        LIMIT 50
    """, (user_id,))
    notifications = cursor.fetchall()
    return jsonify(notifications), 200

@notifications_bp.route('/<int:notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_read(notification_id):
    """Mark a notification as read."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        UPDATE notifications
        SET is_read = TRUE
        WHERE id = %s AND user_id = %s
    """, (notification_id, user_id))
    
    if cursor.rowcount == 0:
        return jsonify({"msg": "Notification not found"}), 404
        
    db.commit()
    return jsonify({"msg": "Notification marked as read"}), 200

@notifications_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_read():
    """Mark all notifications as read for a given user."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        UPDATE notifications
        SET is_read = TRUE
        WHERE user_id = %s AND is_read = FALSE
    """, (user_id,))
    
    db.commit()
    return jsonify({"msg": "All notifications marked as read"}), 200

def create_notification(user_id, type_str, title, message, action_link=None):
    """Internal helper for creating notifications."""
    db = get_db()
    cursor = g.cursor
    
    cursor.execute("""
        INSERT INTO notifications (user_id, type, title, message, action_link)
        VALUES (%s, %s, %s, %s, %s)
    """, (user_id, type_str, title, message, action_link))
    db.commit()
