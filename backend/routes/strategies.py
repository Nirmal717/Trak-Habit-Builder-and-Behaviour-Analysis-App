from flask import Blueprint, request, jsonify
import os
import google.generativeai as genai
import json

strategies_bp = Blueprint('strategies', __name__)

gemini_api_key = os.environ.get("GEMINI_API_KEY")
if gemini_api_key:
    genai.configure(api_key=gemini_api_key)

@strategies_bp.route('/autofill', methods=['POST'])
def generate_autofill_strategy():
    """
    Generate the 4 Laws components for a given habit name using Gemini AI
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("ERROR: GEMINI_API_KEY not found in environment")
        return jsonify({"error": "Gemini API Key is not configured."}), 500

    genai.configure(api_key=api_key)

    data = request.get_json()
    habit_name = data.get('habit_name')
    
    if not habit_name:
        return jsonify({"error": "Habit name is required"}), 400

    prompt = f"""You are an expert in James Clear's "Atomic Habits".
A user wants to build the following habit: "{habit_name}"

Help them fill out the 4 Laws of Behavior Change. Provide your response as a valid RAW JSON object (no markdown tags, no formatting, just the raw JSON) with exactly these 4 keys: "cue", "craving", "response", "reward".

Keep each string extremely brief (1 short sentence max).
- cue: Make it obvious (e.g., "When I wake up" or "After I finish dinner")
- craving: Make it attractive (e.g., "I want to feel energetic")
- response: Make it easy (e.g., "I will do 5 pushups")
- reward: Make it satisfying (e.g., "I will celebrate with a hot shower")

JSON format required:
{{
  "cue": "...",
  "craving": "...",
  "response": "...",
  "reward": "..."
}}"""

    try:
        print(f"DEBUG: Generating AI strategy for habit: {habit_name}")
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        
        # Clean the response text from any markdown formatting
        text = response.text.strip()
        print(f"DEBUG: Raw response from Gemini: {text}")
        
        # Robust JSON extraction
        if "{" in text and "}" in text:
            start = text.find("{")
            end = text.rfind("}") + 1
            json_text = text[start:end]
            result = json.loads(json_text)
            print("DEBUG: Successfully parsed JSON strategy")
            return jsonify(result), 200
        else:
            raise ValueError("No valid JSON found in AI response")

    except Exception as e:
        print(f"ERROR: Gemini autofill failure: {str(e)}")
        # Specific fallback that's more useful
        return jsonify({
            "cue": f"When I first start my day",
            "craving": f"I want to feel the benefits of {habit_name.lower()}",
            "response": f"I will do a small version of {habit_name.lower()}",
            "reward": "I will celebrate a win"
        }), 200


def generate_strategy(cue, craving, response, reward, difficulty='medium', category='General'):
    """
    Generate a personalized step-by-step strategy based on Atomic Habits principles.
    """
    strategy = {
        "steps": [],
        "summary": f"Your personalized strategy for building the habit: {response}"
    }
    
    # Step 1: Make it Obvious (Cue)
    cue_tips = []
    cue_tips.append(f"**Your Cue:** {cue}")
    cue_tips.append("**Implementation Intention:** Use the formula 'When [CUE], I will [RESPONSE]'")
    cue_tips.append("**Visual Cues:** Place reminders in your environment where you'll see them")
    
    if category == 'Health':
        cue_tips.append("**Tip:** Lay out your workout clothes the night before or keep a water bottle visible on your desk")
    elif category == 'Learning':
        cue_tips.append("**Tip:** Keep your book or learning materials in a visible spot where you spend time")
    elif category == 'Productivity':
        cue_tips.append("**Tip:** Set up your workspace the night before so it's ready when you arrive")
    
    strategy["steps"].append({
        "law": "1. Make it Obvious",
        "principle": "Design your environment to make the cues of good habits visible and clear",
        "tips": cue_tips
    })
    
    # Step 2: Make it Attractive (Craving)
    craving_tips = []
    craving_tips.append(f"**Your Motivation:** {craving}")
    craving_tips.append("**Temptation Bundling:** Pair the habit you need to do with something you want to do")
    craving_tips.append("**Join a Culture:** Surround yourself with people who have the habit you want")
    
    if difficulty == 'high':
        craving_tips.append("**For Difficult Habits:** Create a motivation ritual - do something you enjoy immediately before the hard habit")
    
    strategy["steps"].append({
        "law": "2. Make it Attractive",
        "principle": "Bundle habits you need to do with habits you want to do",
        "tips": craving_tips
    })
    
    # Step 3: Make it Easy (Response)
    response_tips = []
    response_tips.append(f"**Your Action:** {response}")
    response_tips.append("**Two-Minute Rule:** Scale down your habit until it takes less than 2 minutes to start")
    response_tips.append("**Reduce Friction:** Decrease the number of steps between you and your good habits")
    
    if difficulty == 'low':
        response_tips.append("**Start Small:** Even on busy days, do the 2-minute version to maintain consistency")
    elif difficulty == 'medium':
        response_tips.append("**Gateway Habit:** Master the first 2 minutes, then gradually increase the scope")
    elif difficulty == 'high':
        response_tips.append("**Simplify First:** Focus on showing up consistently before worrying about performance")
        response_tips.append("**Prep Your Environment:** Reduce friction by preparing everything you need in advance")
    
    strategy["steps"].append({
        "law": "3. Make it Easy",
        "principle": "Reduce friction and make good habits as easy as possible to do",
        "tips": response_tips
    })
    
    # Step 4: Make it Satisfying (Reward)
    reward_tips = []
    reward_tips.append(f"**Your Reward:** {reward}")
    reward_tips.append("**Immediate Gratification:** Give yourself an immediate reward when you complete the habit")
    reward_tips.append("**Habit Tracking:** Use this app to track your progress - seeing your streak grow is rewarding!")
    reward_tips.append("**Never Miss Twice:** If you miss one day, make it a priority to get back on track the next day")
    
    if category == 'Health':
        reward_tips.append("**Celebrate Wins:** After completing your habit, take a moment to feel proud and acknowledge your progress")
    
    strategy["steps"].append({
        "law": "4. Make it Satisfying",
        "principle": "Make good habits immediately satisfying to increase the likelihood of repetition",
        "tips": reward_tips
    })
    
    formatted_strategy = format_strategy_text(strategy)
    
    return {
        "strategy": strategy,
        "formatted_text": formatted_strategy
    }

def format_strategy_text(strategy):
    text = f"{strategy['summary']}\n\n"
    
    for step in strategy["steps"]:
        text += f"## {step['law']}\n"
        text += f"*{step['principle']}*\n\n"
        for tip in step['tips']:
            text += f"- {tip}\n"
        text += "\n"
    
    return text

@strategies_bp.route('/generate', methods=['POST'])
def generate_strategy_endpoint():
    data = request.get_json()
    
    cue = data.get('cue', '')
    craving = data.get('craving', '')
    response = data.get('response', '')
    reward = data.get('reward', '')
    difficulty = data.get('difficulty', 'medium')
    category = data.get('category', 'General')
    
    if not all([cue, craving, response, reward]):
        return jsonify({
            "msg": "All four components (cue, craving, response, reward) are required"
        }), 400
    
    result = generate_strategy(cue, craving, response, reward, difficulty, category)
    
    return jsonify(result), 200
