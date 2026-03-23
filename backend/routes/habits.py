from flask import Blueprint, request, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from datetime import date, timedelta

habits_bp = Blueprint('habits', __name__)

@habits_bp.route('/', methods=['GET'])
@jwt_required()
def get_habits():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT * FROM habits WHERE user_id = %s AND active = TRUE", (user_id,))
    habits = cursor.fetchall()

    today = date.today()
    for habit in habits:
        cursor.execute(
            "SELECT status FROM habit_logs WHERE habit_id = %s AND checkin_date = %s",
            (habit['id'], today)
        )
        log = cursor.fetchone()
        habit['today_status'] = log['status'] if log else 'pending'

    return jsonify(habits), 200


@habits_bp.route('/<int:habit_id>', methods=['GET'])
@jwt_required()
def get_habit(habit_id):
    """Get a single habit by ID"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT * FROM habits WHERE id = %s AND user_id = %s", (habit_id, user_id))
    habit = cursor.fetchone()
    if not habit:
        return jsonify({"msg": "Habit not found"}), 404

    today = date.today()
    cursor.execute("SELECT status FROM habit_logs WHERE habit_id = %s AND checkin_date = %s", (habit_id, today))
    log = cursor.fetchone()
    habit['today_status'] = log['status'] if log else 'pending'

    return jsonify(habit), 200


@habits_bp.route('/', methods=['POST'])
@jwt_required()
def create_habit():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    name = data.get('name')
    category = data.get('category', 'General')
    description = data.get('description', '')
    frequency = data.get('frequency', 'daily')
    difficulty = data.get('difficulty', 'medium')
    
    cue = data.get('cue')
    craving = data.get('craving')
    response = data.get('response')
    reward = data.get('reward')
    implementation_strategy = None

    if not name:
        return jsonify({"msg": "Habit name is required"}), 400

    if all([cue, craving, response, reward]):
        try:
            from routes.strategies import generate_strategy
            strategy_result = generate_strategy(cue, craving, response, reward, difficulty, category)
            implementation_strategy = strategy_result['formatted_text']
        except Exception as e:
            print(f"Strategy generation error: {e}")

    db = get_db()
    cursor = g.cursor

    try:
        cursor.execute(
            """INSERT INTO habits 
            (user_id, name, description, category, frequency, difficulty, cue, craving, response, reward, implementation_strategy) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (user_id, name, description, category, frequency, difficulty, cue, craving, response, reward, implementation_strategy)
        )
        db.commit()
    except Exception as e:
        return jsonify({"msg": str(e)}), 500

    return jsonify({"msg": "Habit created", "id": cursor.lastrowid}), 201


@habits_bp.route('/<int:habit_id>', methods=['PUT'])
@jwt_required()
def update_habit(habit_id):
    """Update an existing habit"""
    user_id = get_jwt_identity()
    data = request.get_json()
    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT id FROM habits WHERE id = %s AND user_id = %s", (habit_id, user_id))
    if not cursor.fetchone():
        return jsonify({"msg": "Habit not found or unauthorized"}), 404

    name = data.get('name')
    description = data.get('description', '')
    category = data.get('category', 'General')
    frequency = data.get('frequency', 'daily')
    difficulty = data.get('difficulty', 'medium')
    cue = data.get('cue')
    craving = data.get('craving')
    response = data.get('response')
    reward = data.get('reward')

    try:
        cursor.execute("""
            UPDATE habits SET 
                name = %s, description = %s, category = %s, 
                frequency = %s, difficulty = %s,
                cue = %s, craving = %s, response = %s, reward = %s
            WHERE id = %s
        """, (name, description, category, frequency, difficulty,
              cue, craving, response, reward, habit_id))
        db.commit()
        return jsonify({"msg": "Habit updated"}), 200
    except Exception as e:
        return jsonify({"msg": str(e)}), 500


@habits_bp.route('/<int:habit_id>', methods=['DELETE'])
@jwt_required()
def delete_habit(habit_id):
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT id FROM habits WHERE id = %s AND user_id = %s", (habit_id, user_id))
    if not cursor.fetchone():
        return jsonify({"msg": "Habit not found or unauthorized"}), 404

    cursor.execute("DELETE FROM habits WHERE id = %s", (habit_id,))
    db.commit()
    return jsonify({"msg": "Habit deleted"}), 200


@habits_bp.route('/<int:habit_id>/checkin', methods=['POST'])
@jwt_required()
def checkin_habit(habit_id):
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    status = data.get('status', 'completed')
    notes = data.get('notes', '')
    checkin_date = data.get('date', str(date.today()))

    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT id, streak FROM habits WHERE id = %s AND user_id = %s", (habit_id, user_id))
    habit = cursor.fetchone()
    if not habit:
        return jsonify({"msg": "Habit not found or unauthorized"}), 404

    # Upsert log
    cursor.execute("""
        INSERT INTO habit_logs (habit_id, checkin_date, status, notes)
        VALUES (%s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE status = VALUES(status), notes = VALUES(notes)
        """,
        (habit_id, checkin_date, status, notes)
    )
    
    # Accurate streak calculation
    if status == 'completed':
        # Check if yesterday was also completed to maintain streak
        yesterday = str(date.today() - timedelta(days=1))
        cursor.execute(
            "SELECT status FROM habit_logs WHERE habit_id = %s AND checkin_date = %s",
            (habit_id, yesterday)
        )
        yesterday_log = cursor.fetchone()
        
        if yesterday_log and yesterday_log['status'] == 'completed':
            new_streak = habit['streak'] + 1
        elif checkin_date == str(date.today()):
            # Starting or restarting streak
            new_streak = max(habit['streak'] + 1, 1) if habit['streak'] > 0 else 1
        else:
            new_streak = habit['streak'] + 1
            
        cursor.execute("UPDATE habits SET streak = %s WHERE id = %s", (new_streak, habit_id))
    elif status == 'failed':
        # Reset streak on failure
        cursor.execute("UPDATE habits SET streak = 0 WHERE id = %s", (habit_id,))

    db.commit()
    return jsonify({"msg": "Check-in recorded", "status": status}), 200


@habits_bp.route('/<int:habit_id>/history', methods=['GET'])
@jwt_required()
def get_habit_history(habit_id):
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT id FROM habits WHERE id = %s AND user_id = %s", (habit_id, user_id))
    if not cursor.fetchone():
        return jsonify({"msg": "Habit not found or unauthorized"}), 404

    cursor.execute(
        "SELECT checkin_date, status, notes FROM habit_logs WHERE habit_id = %s ORDER BY checkin_date DESC",
        (habit_id,)
    )
    logs = cursor.fetchall()
    return jsonify(logs), 200
