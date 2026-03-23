from flask import Blueprint, jsonify, g, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
import os
import google.generativeai as genai
import json

suggestions_bp = Blueprint('suggestions', __name__)

# Configure Gemini
# The API key should be in the .env file as GEMINI_API_KEY
gemini_api_key = os.environ.get("GEMINI_API_KEY")
if gemini_api_key:
    genai.configure(api_key=gemini_api_key)

@suggestions_bp.route('/generate-atomic', methods=['POST'])
@jwt_required()
def generate_atomic_suggestions():
    """Generate 3 distinct Atomic Habit strategy templates using Gemini"""
    if not os.environ.get("GEMINI_API_KEY"):
         return jsonify({"error": "Gemini API Key is not configured on the server."}), 500
         
    data = request.get_json()
    habit_name = data.get('name')
    category = data.get('category', 'General')
    difficulty = data.get('difficulty', 'medium')
    
    if not habit_name:
        return jsonify({"error": "Habit name is required"}), 400

    prompt = f"""
    You are an expert in behavioral psychology and James Clear's Atomic Habits.
    A user wants to build a new habit.
    Habit Name: {habit_name}
    Category: {category}
    Difficulty: {difficulty}
    
    Generate 3 very distinct, creative, and highly practical strategies for this habit following the 4 Laws of Behavior Change. 
    Make sure they are concise and actionable.
    
    Return EXACTLY a JSON array of 3 objects with no markdown formatting, no backticks, and no extra text. Format:
    [
      {{
         "title": "Short catchy title for this strategy",
         "cue": "When I [specific trigger], I will...",
         "craving": "I want to do this because [immediate emotional or physical benefit]...",
         "response": "I will [the specific, easy action, simplified via 2-minute rule]...",
         "reward": "Immediately after, I will [specific immediate reward or celebration]..."
      }}
    ]
    """
    
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        # Parse the JSON string from Gemini
        text_response = response.text.strip()
        if text_response.startswith('```json'):
            text_response = text_response[7:]
        if text_response.endswith('```'):
            text_response = text_response[:-3]
            
        suggestions = json.loads(text_response)
        return jsonify({"suggestions": suggestions}), 200
        
    except Exception as e:
        print("Gemini generation error:", e)
        return jsonify({"error": "Failed to generate suggestions"}), 500

@suggestions_bp.route('/', methods=['GET'])
@jwt_required()
def get_suggestions():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    suggestions = []

    # 1. Detect Habit Fatigue (Any habit with > 3 recent failures/skips)
    cursor.execute(
        """
        SELECT h.name, COUNT(*) as failed_count 
        FROM habit_logs l 
        JOIN habits h ON l.habit_id = h.id 
        WHERE h.user_id = %s 
          AND l.checkin_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) 
          AND l.status IN ('failed', 'skipped')
        GROUP BY h.id 
        HAVING failed_count >= 3
        """,
        (user_id,)
    )
    fatigued_habits = cursor.fetchall()
    
    for habit in fatigued_habits:
        suggestions.append({
            "type": "fatigue",
            "title": f"Reduce difficulty for '{habit['name']}'?",
            "message": "You've missed this habit often recently. Try scaling it back (e.g., read 1 page instead of 10) to keep the streak alive. Consistency > Intensity."
        })

    # 2. Detect Great Consistency (Streak > 7)
    cursor.execute("SELECT name, streak FROM habits WHERE user_id = %s AND streak >= 7", (user_id,))
    strong_habits = cursor.fetchall()

    for habit in strong_habits:
        suggestions.append({
            "type": "growth",
            "title": f"Level up '{habit['name']}'!",
            "message": f"You're on a {habit['streak']} day streak! Consider slightly increasing the difficulty."
        })
        
    # 3. Habit Stacking Suggestion
    if len(strong_habits) > 0:
        anchor_habit = strong_habits[0]['name']
        suggestions.insert(0, {
            "type": "stacking",
            "title": "🧠 Habit Stacking Opportunity",
            "message": f"You are very consistent with '{anchor_habit}'. The best way to build a new habit is to stack it onto this one! (e.g., 'After I {anchor_habit}, I will [New Habit]')."
        })

    # 4. General Atomic Habit Tip (if list is short)
    if len(suggestions) < 3:
        suggestions.append({
            "type": "general",
            "title": "Two-Minute Rule",
            "message": "When you start a new habit, it should take less than two minutes to do. Make it easy to start."
        })

    return jsonify(suggestions), 200
