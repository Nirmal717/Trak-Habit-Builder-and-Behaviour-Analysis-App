from flask import Blueprint, jsonify, g, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from datetime import date, timedelta

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/overview', methods=['GET'])
@jwt_required()
def get_analytics():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    # Total Key Stats
    cursor.execute("SELECT COUNT(*) as total FROM habits WHERE user_id = %s", (user_id,))
    total_habits = cursor.fetchone()['total']

    cursor.execute("SELECT COUNT(*) as completed_today FROM habit_logs l JOIN habits h ON l.habit_id = h.id WHERE h.user_id = %s AND l.checkin_date = CURDATE() AND l.status = 'completed'", (user_id,))
    completed_today = cursor.fetchone()['completed_today']

    # Longest streak across all habits
    cursor.execute("SELECT MAX(streak) as max_streak FROM habits WHERE user_id = %s", (user_id,))
    result = cursor.fetchone()
    longest_streak = result['max_streak'] if result['max_streak'] else 0

    # Total check-ins all time
    cursor.execute("""
        SELECT COUNT(*) as total FROM habit_logs l 
        JOIN habits h ON l.habit_id = h.id 
        WHERE h.user_id = %s AND l.status = 'completed'
    """, (user_id,))
    total_checkins = cursor.fetchone()['total']

    # Weekly Progress (Last 7 days)
    cursor.execute("""
        SELECT DATE(checkin_date) as log_date, COUNT(*) as count 
        FROM habit_logs l 
        JOIN habits h ON l.habit_id = h.id 
        WHERE h.user_id = %s 
          AND l.checkin_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) 
          AND l.status = 'completed'
        GROUP BY log_date
    """, (user_id,))
    
    daily_counts = {row['log_date']: row['count'] for row in cursor.fetchall()}
    today = date.today()
    weekly_progress = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_name = day.strftime("%a")
        count = daily_counts.get(day, 0)
        weekly_progress.append({"name": day_name, "completed": count})

    return jsonify({
        "total_habits": total_habits,
        "completed_today": completed_today,
        "longest_streak": longest_streak,
        "total_checkins": total_checkins,
        "weekly_progress": weekly_progress
    }), 200

@analytics_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_summary():
    """Provides a quick summary for the new Dashboard"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    # Active Habits
    cursor.execute("SELECT COUNT(*) as total FROM habits WHERE user_id = %s", (user_id,))
    activeHabits = cursor.fetchone()['total']

    # Highest Streak
    cursor.execute("SELECT MAX(streak) as max_streak FROM habits WHERE user_id = %s", (user_id,))
    result = cursor.fetchone()
    highestStreak = result['max_streak'] if result['max_streak'] else 0

    # Today Completion %
    cursor.execute("SELECT COUNT(*) as completed_today FROM habit_logs l JOIN habits h ON l.habit_id = h.id WHERE h.user_id = %s AND l.checkin_date = CURDATE() AND l.status = 'completed'", (user_id,))
    completed_today = cursor.fetchone()['completed_today']
    
    todayCompletion = (completed_today / activeHabits * 100) if activeHabits > 0 else 0

    # Programmatic Entropy
    cursor.execute("SELECT h.id, h.streak, EXISTS(SELECT 1 FROM habit_logs WHERE habit_id = h.id AND checkin_date = CURDATE() AND status = 'completed') as today_completed FROM habits h WHERE h.user_id = %s AND h.active = TRUE", (user_id,))
    habits = cursor.fetchall()

    completion_count = completed_today
    total_habits = activeHabits
    completion_rate = (completion_count / total_habits) if total_habits > 0 else 0

    avg_streak = sum(h.get('streak', 0) for h in habits) / total_habits if total_habits > 0 else 0
    consistency_score = min(1.0, avg_streak / 7.0)

    coherence = (completion_rate * 0.6) + (consistency_score * 0.4)
    entropy_score = int((1 - coherence) * 100)

    if entropy_score < 25:
        entropy_label = "Excellent"
    elif entropy_score < 50:
        entropy_label = "Good"
    elif entropy_score < 75:
        entropy_label = "Needs Attention"
    else:
        entropy_label = "Struggling"

    from datetime import datetime
    quotes = [
        "Order is not merely a goal, but a way of being.",
        "Systemic resilience is built one ritual at a time.",
        "The quality of your life is the sum of your behavioral resonance.",
        "Chaos is just a system whose order hasn't been mapped yet.",
        "Entropy increases by nature; order increases by will.",
        "Habits are the compound interest of self-improvement.",
        "Success is the product of daily habits—not once-in-a-lifetime transformations."
    ]
    quote_of_day = quotes[datetime.now().day % len(quotes)]

    return jsonify({
        "activeHabits": activeHabits,
        "highestStreak": highestStreak,
        "todayCompletion": todayCompletion,
        "system_entropy": entropy_score,
        "entropy_label": entropy_label,
        "daily_quote": quote_of_day
    }), 200

@analytics_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_analytics_dashboard_data():
    """Provides comprehensive data for the Analytics page"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    # Base habits list
    cursor.execute("SELECT id FROM habits WHERE user_id = %s", (user_id,))
    habits = cursor.fetchall()

    # Quote
    quote = "Habits are the compound interest of self-improvement."

    # Categories
    cursor.execute("""
        SELECT h.category, COUNT(DISTINCT h.id) as count
        FROM habits h
        WHERE h.user_id = %s
        GROUP BY h.category
    """, (user_id,))
    rows = cursor.fetchall()
    categories = {row['category']: row['count'] for row in rows}

    # Trend (Last 7 Days)
    cursor.execute("""
        SELECT DATE(checkin_date) as log_date, COUNT(*) as count 
        FROM habit_logs l 
        JOIN habits h ON l.habit_id = h.id 
        WHERE h.user_id = %s 
          AND l.checkin_date >= DATE_SUB(CURDATE(), INTERVAL 29 DAY) 
          AND l.status = 'completed'
        GROUP BY log_date
    """, (user_id,))
    
    daily_counts = {row['log_date']: row['count'] for row in cursor.fetchall()}
    today = date.today()
    trend = []
    
    # Fill exactly 30 days for heatmap & line chart consistency
    for i in range(29, -1, -1):
        day = today - timedelta(days=i)
        count = daily_counts.get(day, 0)
        trend.append({
            "date": str(day),
            "completed": count
        })

    # Stats for top row
    cursor.execute("SELECT MAX(streak) as max_streak FROM habits WHERE user_id = %s", (user_id,))
    res = cursor.fetchone()
    highest_streak = res['max_streak'] if res['max_streak'] else 0

    cursor.execute("SELECT COUNT(*) as completed_today FROM habit_logs l JOIN habits h ON l.habit_id = h.id WHERE h.user_id = %s AND l.checkin_date = CURDATE() AND l.status = 'completed'", (user_id,))
    completed_today = cursor.fetchone()['completed_today']
    today_completion = (completed_today / len(habits) * 100) if len(habits) > 0 else 0

    consistency = sum([t['completed'] for t in trend]) / (len(habits) * 30) if len(habits) > 0 else 0

    return jsonify({
        "habits": habits,
        "categories": categories,
        "trend": trend,
        "quote": quote,
        "highest_streak": highest_streak,
        "today_completion": today_completion,
        "consistency": consistency
    }), 200


@analytics_bp.route('/categories', methods=['GET'])
@jwt_required()
def get_category_breakdown():
    """Category breakdown - habits count and completion rate per category"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("""
        SELECT 
            h.category,
            COUNT(DISTINCT h.id) as habit_count,
            COUNT(CASE WHEN l.status = 'completed' THEN 1 END) as completed,
            COUNT(l.id) as total_logs
        FROM habits h
        LEFT JOIN habit_logs l ON h.id = l.habit_id 
            AND l.checkin_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        WHERE h.user_id = %s
        GROUP BY h.category
        ORDER BY habit_count DESC
    """, (user_id,))
    
    rows = cursor.fetchall()
    result = []
    for row in rows:
        result.append({
            "category": row['category'],
            "habit_count": row['habit_count'],
            "completed": row['completed'],
            "total_logs": row['total_logs'],
            "completion_rate": round((row['completed'] / row['total_logs'] * 100) if row['total_logs'] > 0 else 0)
        })
    
    return jsonify(result), 200


@analytics_bp.route('/monthly', methods=['GET'])
@jwt_required()
def get_monthly_data():
    """Get 30-day daily completion data for heatmap"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("""
        SELECT DATE(l.checkin_date) as log_date,
               COUNT(CASE WHEN l.status = 'completed' THEN 1 END) as completed,
               COUNT(CASE WHEN l.status = 'failed' THEN 1 END) as failed,
               COUNT(CASE WHEN l.status = 'skipped' THEN 1 END) as skipped,
               COUNT(*) as total
        FROM habit_logs l
        JOIN habits h ON l.habit_id = h.id
        WHERE h.user_id = %s AND l.checkin_date >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
        GROUP BY log_date
        ORDER BY log_date ASC
    """, (user_id,))
    
    rows = cursor.fetchall()
    daily_data = {str(row['log_date']): row for row in rows}
    
    today = date.today()
    result = []
    for i in range(29, -1, -1):
        day = today - timedelta(days=i)
        day_str = str(day)
        data = daily_data.get(day_str)
        if data:
            rate = round(data['completed'] / data['total'] * 100) if data['total'] > 0 else 0
        else:
            rate = None
        result.append({
            "date": day_str,
            "day": day.strftime("%d"),
            "month": day.strftime("%b"),
            "completed": data['completed'] if data else 0,
            "total": data['total'] if data else 0,
            "rate": rate
        })
    
    return jsonify(result), 200


@analytics_bp.route('/streaks', methods=['GET'])
@jwt_required()
def get_streaks():
    """Get streak data for all habits"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("""
        SELECT name, category, streak, difficulty
        FROM habits
        WHERE user_id = %s AND active = TRUE
        ORDER BY streak DESC
    """, (user_id,))
    
    habits = cursor.fetchall()
    return jsonify(habits), 200

@analytics_bp.route('/habit/<int:habit_id>', methods=['GET'])
@jwt_required()
def get_habit_analytics(habit_id):
    """Provides detailed trend data for a single specific habit"""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    # Verify habit ownership
    cursor.execute("SELECT name, category, streak, difficulty FROM habits WHERE id = %s AND user_id = %s", (habit_id, user_id))
    habit = cursor.fetchone()
    if not habit:
        return jsonify({"msg": "Habit not found"}), 404

    # Get 30-day history for THIS habit
    cursor.execute("""
        SELECT DATE(l.checkin_date) as log_date, l.status
        FROM habit_logs l
        WHERE l.habit_id = %s AND l.checkin_date >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
        ORDER BY log_date ASC
    """, (habit_id,))
    
    rows = cursor.fetchall()
    daily_status = {str(row['log_date']): row['status'] for row in rows}
    
    today = date.today()
    trend = []
    
    for i in range(29, -1, -1):
        day = today - timedelta(days=i)
        day_str = str(day)
        status = daily_status.get(day_str, 'none')
        trend.append({
            "date": day_str,
            "completed": 1 if status == 'completed' else 0,
            "status": status
        })

    # Stats
    cursor.execute("SELECT COUNT(*) as count FROM habit_logs WHERE habit_id = %s AND status = 'completed'", (habit_id,))
    total_completed = cursor.fetchone()['count']

    return jsonify({
        "info": habit,
        "trend": trend,
        "total_completed": total_completed
    }), 200

import google.generativeai as genai
import os
import json

@analytics_bp.route('/habit/<int:habit_id>/advice', methods=['GET'])
@jwt_required()
def get_habit_advice(habit_id):
    """Provides AI advice on whether to pursue a habit or not based on analytics."""
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    # Verify habit ownership
    cursor.execute("SELECT name, category, streak, difficulty FROM habits WHERE id = %s AND user_id = %s", (habit_id, user_id))
    habit = cursor.fetchone()
    if not habit:
        return jsonify({"msg": "Habit not found"}), 404

    cursor.execute("SELECT COUNT(*) as count FROM habit_logs WHERE habit_id = %s AND status = 'completed'", (habit_id,))
    total_completed = cursor.fetchone()['count']

    # Get recent history
    cursor.execute("SELECT DATE(checkin_date) as log_date, status FROM habit_logs WHERE habit_id = %s AND checkin_date >= DATE_SUB(CURDATE(), INTERVAL 14 DAY) ORDER BY log_date ASC", (habit_id,))
    recent_logs = cursor.fetchall()

    prompt = f"""
    Analyze this habit for a user:
    Habit Name: {habit['name']}
    Category: {habit['category']}
    Difficulty: {habit['difficulty']}
    Current Streak: {habit['streak']}
    Total Completions: {total_completed}
    Recent 14-day Logs: {json.dumps(recent_logs, default=str)}

    Task: Provide advice on whether the user should pursue, persist, simplify, pivot, or drop this habit based on their analytics.
    Return ONLY valid JSON:
    {{
        "advice": "PERSIST/SIMPLIFY/PIVOT/DROP",
        "reason": "Short 1-2 sentence explanation",
        "action_step": "One actionable step the user can take right now"
    }}
    """
    
    try:
        gemini_api_key = os.environ.get("GEMINI_API_KEY")
        genai.configure(api_key=gemini_api_key)
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        ai_data = json.loads(response.text.replace('```json', '').replace('```', '').strip())
        return jsonify(ai_data), 200
    except Exception as e:
        print(f"AI Advice failure: {e}")
        return jsonify({"advice": "UNKNOWN", "reason": "Failed to generate advice.", "action_step": "Keep trying."}), 500

