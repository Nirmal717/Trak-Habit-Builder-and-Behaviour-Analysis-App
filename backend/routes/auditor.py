from flask import Blueprint, jsonify, request, g
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
import google.generativeai as genai
import json
from database import get_db

auditor_bp = Blueprint('auditor', __name__)

gemini_api_key = os.environ.get("GEMINI_API_KEY")
if gemini_api_key:
    genai.configure(api_key=gemini_api_key)

def calculate_entropy_programmatically(habits):
    """
    Calculates System Entropy based on real performance data.
    Returns (score, label, color, description)
    """
    if not habits:
        return 0, "Dormant", "#10B981", "System idle. No active signals detected."

    # 1. Completion Rate Factor
    completion_count = sum(1 for h in habits if h.get('today_completed'))
    total_habits = len(habits)
    completion_rate = (completion_count / total_habits) if total_habits > 0 else 0

    # 2. Consistency Factor (based on streaks)
    avg_streak = sum(h.get('streak', 0) for h in habits) / total_habits if total_habits > 0 else 0
    consistency_score = min(1.0, avg_streak / 7.0) # Reach max consistency after 7-day avg streak

    # Entropy is the measure of disorder (1 - Coherence)
    coherence = (completion_rate * 0.6) + (consistency_score * 0.4)
    entropy_score = int((1 - coherence) * 100)

    if entropy_score < 25:
        return entropy_score, "High Coherence", "#10B981", "System is in high-order homeostasis. Momentum is sustained."
    elif entropy_score < 50:
        return entropy_score, "Stable Order", "#3B82F6", "System is functional but prone to minor drift."
    elif entropy_score < 75:
        return entropy_score, "Fragmented", "#F59E0B", "High degree of systemic friction detected."
    else:
        return entropy_score, "Chaotic", "#EF4444", "Complete behavioral decoherence. Immediate recalibration required."

@auditor_bp.route('/audit', methods=['GET'])
@jwt_required()
def run_system_audit():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    # Comprehensive query for metrics
    query = """
    SELECT h.id, h.name, h.category, h.difficulty,
    EXISTS(SELECT 1 FROM habit_logs WHERE habit_id = h.id AND checkin_date = CURDATE() AND status = 'completed') as today_completed,
    (SELECT COUNT(*) FROM habit_logs WHERE habit_id = h.id AND status = 'completed') as total,
    h.streak
    FROM habits h WHERE h.user_id = %s AND h.active = TRUE
    """
    cursor.execute(query, (user_id,))
    habits = cursor.fetchall()

    if not habits:
        return jsonify({
            "system_entropy": 0,
            "entropy_label": "Dormant",
            "summary": "System idle. No active signals detected.",
            "analysis": [],
            "resonance_map": [],
            "habit_advice": [],
            "daily_quote": "Order is not merely a goal, but a way of being.",
            "habits": [],
            "system_status": "DORMANT"
        })

    # Pure AI Audit
    prompt = f"""
    Perform a 'Habit System Audit' based on these behavioral signals:
    Behavioral Signals: {json.dumps(habits, indent=2)}

    Tasks:
    1. Calculate Inconsistency Score based on completion rate and consistency (0 to 100, where 100 is highly inconsistent and 0 is perfect consistency).
    2. Provide a Label (e.g., Excellent, Good, Needs Attention, Struggling).
    3. Provide a 1-2 sentence Summary describing the overall system state.
    4. Habit Connections: List 3-5 interconnections (Source -> Target) describing how these habits affect each other based on logical relations.
    5. Core Diagnostics: Give 2-3 key findings (type: "strength", "weakness", or "insight" (for neutral)). Provide title and content.
    6. Strategic Pivot: Advice for each habit ID (PERSIST, SIMPLIFY, PIVOT, or DROP) with a reason.
    7. Daily Quote: Create 1 relevant motivational quote for their specific situation.

    Return ONLY valid JSON:
    {{
        "system_entropy": Integer,
        "entropy_label": "String",
        "summary": "String",
        "analysis": [{{ "type": "strength/weakness/insight", "title": "...", "content": "..." }}],
        "resonance_map": [{{ "source_habit": "...", "target_habit": "...", "resonance_strength": "High/Medium", "description": "..." }}],
        "habit_advice": [{{ "habit_id": ID, "advice": "...", "reason": "..." }}],
        "daily_quote": "String"
    }}
    """

    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        # Robustly extract JSON even if model wraps in markdown code fences
        raw = response.text.strip()
        import re
        json_match = re.search(r'\{[\s\S]*\}', raw)
        if not json_match:
            raise ValueError("No JSON block found in AI response.")
        ai_data = json.loads(json_match.group())
    except Exception as e:
        print(f"AI Audit partial failure: {e}")
        # Fallback: use programmatic entropy with professional analysis
        entropy_score, entropy_label, _, _ = calculate_entropy_programmatically(habits)
        total_completed = sum(1 for h in habits if h.get('today_completed'))
        total = len(habits)
        avg_streak = sum(h.get('streak', 0) for h in habits) / total if total > 0 else 0
        
        
        # Calculate habit advice programmatically
        habit_advice = []
        for h in habits:
            streak = h.get('streak', 0)
            total_logs = h.get('total', 0)
            today_comp = h.get('today_completed', 0)
            
            # Simple heuristic
            if streak >= 3:
                advice = "CONTINUE"
                reason = "You are progressing beautifully. Keep the streak alive!"
            elif streak > 0 or today_comp:
                advice = "MOTIVATE"
                reason = "You are building momentum. Don't stop now, stay consistent!"
            else:
                advice = "DROP OR REVISE"
                reason = "This habit isn't progressing. Consider dropping it or tweaking the difficulty."
                
            habit_advice.append({
                "habit_id": h.get("id"),
                "habit_name": h.get("name"),
                "advice": advice,
                "reason": reason
            })
            
        ai_data = {
            "system_entropy": entropy_score,
            "entropy_label": entropy_label,
            "summary": f"{total_completed}/{total} habits completed today. Average streak: {avg_streak:.1f} days.",
            "analysis": [
                {"type": "insight", "title": "Active Habits Monitored", "content": f"You currently have {total} active habits being tracked in the system."},
                {"type": "strength" if total_completed >= total else "weakness", "title": "Today's Completion", "content": f"Completed {total_completed} out of {total} habits today ({round(total_completed/total*100) if total else 0}% rate)."},
                {"type": "insight", "title": "Streak Consistency", "content": f"Your average streak across all habits is {avg_streak:.1f} days. Keep building momentum."},
            ],
            "resonance_map": [],
            "habit_advice": habit_advice,
            "daily_quote": "Discipline is choosing between what you want now and what you want most."
        }

    return jsonify({
        "system_entropy": ai_data.get('system_entropy', 50),
        "entropy_label": ai_data.get('entropy_label', 'Recalibrating'),
        "summary": ai_data.get('summary', ''),
        "analysis": ai_data.get('analysis', []),
        "resonance_map": ai_data.get('resonance_map', []),
        "habit_advice": ai_data.get('habit_advice', []),
        "daily_quote": ai_data.get('daily_quote', ''),
        "habits": habits,
        "system_status": "CALIBRATED"
    })


