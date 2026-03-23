from flask import Blueprint, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db

achievements_bp = Blueprint('achievements', __name__)

# Badge definitions
BADGE_DEFINITIONS = [
    {"id": "first_habit", "name": "First Step", "emoji": "🌱", "description": "Created your first habit", "type": "milestone"},
    {"id": "streak_3", "name": "3-Day Streak", "emoji": "🔥", "description": "Maintained a 3-day streak", "type": "streak"},
    {"id": "streak_7", "name": "Week Warrior", "emoji": "⚡", "description": "Maintained a 7-day streak", "type": "streak"},
    {"id": "streak_21", "name": "21-Day Champion", "emoji": "🏆", "description": "21-day streak - habit formed!", "type": "streak"},
    {"id": "streak_66", "name": "Habit Master", "emoji": "👑", "description": "66-day streak - automatic behavior!", "type": "streak"},
    {"id": "habits_5", "name": "Multi-Tasker", "emoji": "🎯", "description": "Tracking 5 or more habits", "type": "milestone"},
    {"id": "all_complete", "name": "Perfect Day", "emoji": "✨", "description": "Completed all habits in a day", "type": "performance"},
    {"id": "checkins_10", "name": "Consistent", "emoji": "📅", "description": "Logged 10 total check-ins", "type": "performance"},
    {"id": "checkins_50", "name": "Dedicated", "emoji": "💪", "description": "Logged 50 total check-ins", "type": "performance"},
    {"id": "checkins_100", "name": "Century Club", "emoji": "🎖️", "description": "100 total check-ins!", "type": "performance"},
    {"id": "diverse_3", "name": "Well-Rounded", "emoji": "🌈", "description": "Habits in 3+ different categories", "type": "diversity"},
    {"id": "early_bird", "name": "Early Bird", "emoji": "🌅", "description": "Has a morning habit with streak > 5", "type": "special"},
    {"id": "ai_user", "name": "AI-Powered", "emoji": "🤖", "description": "Used AI auto-fill to generate a strategy", "type": "special"},
]

def compute_user_badges(user_id, cursor):
    """Compute which badges the user has earned"""
    earned = []
    
    # Total habits
    cursor.execute("SELECT COUNT(*) as count FROM habits WHERE user_id = %s", (user_id,))
    habit_count = cursor.fetchone()['count']
    
    # Total check-ins
    cursor.execute("""
        SELECT COUNT(*) as count FROM habit_logs l
        JOIN habits h ON l.habit_id = h.id
        WHERE h.user_id = %s AND l.status = 'completed'
    """, (user_id,))
    total_checkins = cursor.fetchone()['count']
    
    # Max streak
    cursor.execute("SELECT MAX(streak) as max_streak FROM habits WHERE user_id = %s", (user_id,))
    result = cursor.fetchone()
    max_streak = result['max_streak'] or 0
    
    # Categories
    cursor.execute("SELECT COUNT(DISTINCT category) as count FROM habits WHERE user_id = %s", (user_id,))
    category_count = cursor.fetchone()['count']
    
    # Perfect day: all habits completed on any day
    cursor.execute("""
        SELECT l.checkin_date, 
               COUNT(CASE WHEN l.status = 'completed' THEN 1 END) as completed,
               COUNT(*) as total
        FROM habit_logs l
        JOIN habits h ON l.habit_id = h.id
        WHERE h.user_id = %s
        GROUP BY l.checkin_date
        HAVING completed = total AND total > 1
        LIMIT 1
    """, (user_id,))
    perfect_day = cursor.fetchone()

    # AI-used: habits with cue set (indicates AI or manual strategy)
    cursor.execute("SELECT COUNT(*) as count FROM habits WHERE user_id = %s AND cue IS NOT NULL AND cue != ''", (user_id,))
    ai_habits = cursor.fetchone()['count']

    # Evaluate badges
    if habit_count >= 1:
        earned.append("first_habit")
    if max_streak >= 3:
        earned.append("streak_3")
    if max_streak >= 7:
        earned.append("streak_7")
    if max_streak >= 21:
        earned.append("streak_21")
    if max_streak >= 66:
        earned.append("streak_66")
    if habit_count >= 5:
        earned.append("habits_5")
    if perfect_day:
        earned.append("all_complete")
    if total_checkins >= 10:
        earned.append("checkins_10")
    if total_checkins >= 50:
        earned.append("checkins_50")
    if total_checkins >= 100:
        earned.append("checkins_100")
    if category_count >= 3:
        earned.append("diverse_3")
    if ai_habits >= 1:
        earned.append("ai_user")
    
    return earned


@achievements_bp.route('/', methods=['GET'])
@jwt_required()
def get_achievements():
    """Get all achievements with earned status for current user"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    earned_ids = compute_user_badges(user_id, cursor)

    result = []
    for badge in BADGE_DEFINITIONS:
        result.append({
            **badge,
            "earned": badge['id'] in earned_ids
        })

    earned_count = len(earned_ids)
    total_count = len(BADGE_DEFINITIONS)

    return jsonify({
        "badges": result,
        "earned_count": earned_count,
        "total_count": total_count,
        "completion_pct": round(earned_count / total_count * 100)
    }), 200


@achievements_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_achievement_summary():
    """Get just earned badge count for dashboard"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    earned_ids = compute_user_badges(user_id, cursor)
    earned_badges = [b for b in BADGE_DEFINITIONS if b['id'] in earned_ids]

    return jsonify({
        "earned": earned_badges,
        "earned_count": len(earned_badges),
        "total_count": len(BADGE_DEFINITIONS)
    }), 200
