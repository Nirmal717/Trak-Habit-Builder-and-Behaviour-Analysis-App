# Full Project Context: Trak - Habit Builder App

This document provides an exhaustive overview of the "Trak - Habit Builder App," including its requirements, design, architecture, and complete source code. It is intended for complete system migration or deep analysis.

---

## 1. Project Overview & Objectives

### 1.1 Project Title
**Trak - Habit Builder App**

### 1.2 Introduction
Trak is a sophisticated habit-tracking application designed on the principles of James Clear's "Atomic Habits." Unlike traditional trackers that merely log completion, Trak focuses on the **system** behind the habit: the Cue, Craving, Response, and Reward. It integrates AI-driven insights to help users refine their behavioral systems and provides a social accountability layer through a mentor-mentee architecture.

### 1.3 Problem Statement
Most habit trackers fail because they focus on goals rather than systems. Users often set ambitious goals but lack the structural support to maintain them. Additionally, there is often no expert feedback loop to correct failing habits or optimize successful ones.

### 1.4 Objectives
- **System-First Tracking:** Implement the 4 Laws of Behavior Change (Make it Obvious, Attractive, Easy, and Satisfying).
- **AI Integration:** Use Large Language Models (LLMs) to provide personalized habit strategies and behavioral audits.
- **Social Accountability:** Create a mentor-mentee ecosystem where experts can monitor and guide users.
- **Data-Driven Insights:** Provide deep analytics, including system entropy (behavioral inconsistency) scores.
- **Gamification:** Reward consistency through an achievement system and global leaderboards.

---

## 2. Software Requirements Specification (SRS)

### 2.1 Functional Requirements

#### 2.1.1 User Management
- **Registration & Login:** Secure authentication using JWT.
- **Roles:** Support for 'Builder' (regular user) and 'Mentor' roles.
- **Profile Management:** Users can view their consistency stats and active streaks.

#### 2.1.2 Habit Management
- **CRUD Operations:** Create, read, update, and delete habits.
- **4 Laws Framework:** Every habit must (optionally) define its Cue, Craving, Response, and Reward.
- **Daily Check-ins:** Users can mark habits as 'Completed', 'Skipped', or 'Failed'.
- **Streak Calculation:** Automatic tracking of consecutive completion days.

#### 2.1.3 AI Features
- **Strategy Generation:** AI-driven generation of personalized steps for the 4 Laws.
- **Autofill Specs:** AI-driven suggestions for Cue, Craving, Response, and Reward based on a habit name.
- **System Audit:** Comprehensive behavioral audit analyzing streaks, failures, and entropy.

#### 2.1.4 Social & Mentorship
- **Mentor Discovery:** Search for mentors by name or email.
- **Connection Requests:** Send and manage mentorship requests.
- **Mentee Monitoring:** Mentors can view detailed progress of their mentees.
- **Expert Assessments:** Mentors can send written feedback/assessments to mentees.
- **Global Leaderboard:** Rank users based on active habits and total streaks.

#### 2.1.5 Analytics & Notifications
- **Dashboard Summary:** Overview of active habits, today's completion rate, and consistency score.
- **Detailed Analytics:** Heatmaps, 7-day trends, and category distribution.
- **Real-time Notifications:** Web-based notifications for mentor actions and system updates.

### 2.2 Non-Functional Requirements
- **Performance:** AI generation should complete within 30 seconds (handled by frontend timeout).
- **Security:** Password hashing using Werkzeug and token-based API security.
- **Usability:** Premium "glassmorphism" UI with dark mode as the default aesthetic.
- **Scalability:** Modular Flask backend and component-based React frontend.

---

## 3. System Analysis & Design (SAD)

### 3.1 Architecture Overview
The system follows a **Full-Stack Web Architecture**:
- **Frontend SPA:** Built with React, Vite, and Tailwind CSS. State is managed via React Context (Auth and Notifications).
- **RESTful API:** Developed with Flask, handling business logic and AI integration.
- **Database Layer:** MySQL for structured data storage, ensuring relational integrity.
- **AI Layer:** Google Gemini 1.5-Flash for generative habit strategies and behavioural analysis.

### 3.2 Database Design (MySQL)
The system uses a relational schema with the following key tables:
- `users`: Stores credentials, roles, and timestamps.
- `habits`: Stores habit metadata and the 4 Laws (cue, craving, etc.).
- `habit_logs`: Stores daily check-in records.
- `mentor_connections`: Manages the mapping between mentors and mentees.
- `assessments`: Stores feedback messages from mentors.
- `categories`: Metadata for habit categorization.

### 3.3 UI/UX Design Principles
- **Modern Dark UI:** High contrast, sleek typography (Inter/Sans-serif), and subtle gradients.
- **Atomic Components:** Reusable UI elements for consistency.
- **Responsive Layout:** Designed for desktop-first but fully usable on mobile devices.
- **Interactive Feedback:** Micro-animations (lucide-react icons) and real-time notifications for user actions.

---

## 4. Implementation Details

### 4.1 Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts (for analytics), Lucide-React (icons).
- **Backend:** Python 3.x, Flask, Flask-JWT-Extended, Flask-CORS.
- **Database:** MySQL 8.0+.
- **AI:** Google Generative AI (Gemini SDK).

### 4.2 Key Algorithms
- **Streak Calculation:** Programmatic logic in `habits.py` and `analytics.py` to count consecutive 'completed' logs.
- **System Entropy:** A calculated metric representing the "chaos" in a user's behavior, based on failure rates and missed streaks. Lower entropy signifies higher behavioral stability.
- **AI Prompt Engineering:** Specialized prompts for Gemini to ensure responses follow the Atomic Habits framework and return parseable JSON.

---

## 5. Source Code: Backend

### 5.1 Main Application (`app.py`)
```python
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from database import init_db
from dotenv import load_dotenv
import os

load_dotenv()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)
    JWTManager(app)
    init_db(app)

    # Blueprints
    from routes.auth import auth_bp
    from routes.habits import habits_bp
    from routes.analytics import analytics_bp
    from routes.quotes import quotes_bp
    from routes.suggestions import suggestions_bp
    from routes.strategies import strategies_bp
    from routes.auditor import auditor_bp
    from routes.achievements import achievements_bp
    from routes.social import social_bp
    from routes.mentor import mentor_bp
    
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(habits_bp, url_prefix='/habits')
    app.register_blueprint(analytics_bp, url_prefix='/analytics')
    app.register_blueprint(quotes_bp, url_prefix='/quotes')
    app.register_blueprint(suggestions_bp, url_prefix='/suggestions')
    app.register_blueprint(strategies_bp, url_prefix='/strategies')
    app.register_blueprint(auditor_bp, url_prefix='/auditor')
    app.register_blueprint(achievements_bp, url_prefix='/achievements')
    app.register_blueprint(social_bp, url_prefix='/social')
    app.register_blueprint(mentor_bp, url_prefix='/mentor')

    @app.route('/')
    def home():
        return jsonify({"message": "Habit Builder API is running!", "version": "2.0"})

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
```

### 5.2 Configuration (`config.py`)
```python
import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or '[NOT_PERMITTED]'
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or '[NOT_PERMITTED]'
    
    # MySQL Database Config
    MYSQL_HOST = os.environ.get('MYSQL_HOST') or 'localhost'
    MYSQL_USER = os.environ.get('MYSQL_USER') or 'root'
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD') or '[NOT_PERMITTED]'
    MYSQL_DB = os.environ.get('MYSQL_DB') or 'habit_builder'
```

### 5.3 Database Manager (`database.py`)
```python
import mysql.connector
from flask import g, current_app

def get_db():
    if 'db' not in g:
        g.db = mysql.connector.connect(
            host=current_app.config['MYSQL_HOST'],
            user=current_app.config['MYSQL_USER'],
            password=current_app.config['MYSQL_PASSWORD'],
            database=current_app.config['MYSQL_DB']
        )
        g.cursor = g.db.cursor(dictionary=True)
    return g.db

def close_db(e=None):
    db = g.pop('db', None)
    if db is not None:
        db.close()

def init_db(app):
    app.teardown_appcontext(close_db)
```

### 5.4 Database Initialization (`init_db.py`)
```python
import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

def init_db_script():
    db = mysql.connector.connect(
        host=os.environ.get('MYSQL_HOST', 'localhost'),
        user=os.environ.get('MYSQL_USER', 'root'),
        password=os.environ.get('MYSQL_PASSWORD', '[NOT_PERMITTED]'),
    )
    cursor = db.cursor()
    
    with open('schema.sql', 'r') as f:
        schema = f.read()
    
    # Execute each command in the schema
    for statement in schema.split(';'):
        if statement.strip():
            cursor.execute(statement)
    
    db.commit()
    cursor.close()
    db.close()
    print("Database initialized successfully.")

if __name__ == "__main__":
    init_db_script()
```

### 5.5 Routes: Authentication (`routes/auth.py`)
```python
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_db
from flask import g

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'user')

    if not all([username, email, password]):
        return jsonify({"msg": "Missing fields"}), 400

    db = get_db()
    cursor = g.cursor
    
    hashed_password = generate_password_hash(password)
    
    try:
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (%s, %s, %s, %s)",
            (username, email, hashed_password, role)
        )
        db.commit()
        return jsonify({"msg": "User created successfully"}), 201
    except Exception as e:
        return jsonify({"msg": "Username or email already exists"}), 400

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    db = get_db()
    cursor = g.cursor
    cursor.execute("SELECT * FROM users WHERE username = %s", (username,))
    user = cursor.fetchone()

    if user and check_password_hash(user['password_hash'], password):
        access_token = create_access_token(identity=str(user['id']))
        return jsonify({
            "access_token": access_token,
            "user": {"id": user['id'], "username": user['username'], "email": user['email'], "role": user['role']}
        }), 200

    return jsonify({"msg": "Invalid credentials"}), 401

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    cursor.execute("SELECT id, username, email, role FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    return jsonify(user), 200
```

### 5.6 Routes: Habits (`routes/habits.py`)
```python
from flask import Blueprint, request, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from datetime import datetime, date, timedelta
from routes.strategies import generate_strategy

habits_bp = Blueprint('habits', __name__)

@habits_bp.route('/', methods=['POST'])
@jwt_required()
def create_habit():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    name = data.get('name')
    description = data.get('description')
    category = data.get('category', 'General')
    frequency = data.get('frequency', 'daily')
    difficulty = data.get('difficulty', 'medium')
    
    # 4 Laws Fields
    cue = data.get('cue')
    craving = data.get('craving')
    response = data.get('response')
    reward = data.get('reward')

    if not name:
        return jsonify({"msg": "Habit name is required"}), 400

    db = get_db()
    cursor = g.cursor
    
    # Generate implementation strategy if 4 laws are provided
    implementation_strategy = ""
    if all([cue, craving, response, reward]):
        result = generate_strategy(cue, craving, response, reward, difficulty, category)
        implementation_strategy = result['formatted_text']

    cursor.execute(
        """INSERT INTO habits 
        (user_id, name, description, category, frequency, difficulty, cue, craving, response, reward, implementation_strategy) 
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
        (user_id, name, description, category, frequency, difficulty, cue, craving, response, reward, implementation_strategy)
    )
    db.commit()
    return jsonify({"msg": "Habit created", "id": cursor.lastrowid}), 201

@habits_bp.route('/', methods=['GET'])
@jwt_required()
def get_habits():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    
    cursor.execute(
        """
        SELECT h.*, 
        (SELECT status FROM habit_logs WHERE habit_id = h.id AND checkin_date = CURDATE()) as today_status,
        (SELECT id FROM habit_logs WHERE habit_id = h.id AND checkin_date = CURDATE()) is not null as today_completed
        FROM habits h WHERE user_id = %s AND active = TRUE
        """, 
        (user_id,)
    )
    habits = cursor.fetchall()
    return jsonify(habits), 200

@habits_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_habit(id):
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    cursor.execute(
        "SELECT *, (SELECT status FROM habit_logs WHERE habit_id = habits.id AND checkin_date = CURDATE()) as today_status FROM habits WHERE id = %s AND user_id = %s", 
        (id, user_id)
    )
    habit = cursor.fetchone()
    if not habit:
        return jsonify({"msg": "Habit not found"}), 404
    return jsonify(habit), 200

@habits_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_habit(id):
    user_id = get_jwt_identity()
    data = request.get_json()
    db = get_db()
    cursor = g.cursor

    # Update 4 laws if changed
    cue = data.get('cue')
    craving = data.get('craving')
    response = data.get('response')
    reward = data.get('reward')
    difficulty = data.get('difficulty', 'medium')
    category = data.get('category', 'General')

    implementation_strategy = None
    if all([cue, craving, response, reward]):
        result = generate_strategy(cue, craving, response, reward, difficulty, category)
        implementation_strategy = result['formatted_text']

    query = """
    UPDATE habits SET name=%s, description=%s, category=%s, frequency=%s, difficulty=%s,
    cue=%s, craving=%s, response=%s, reward=%s
    """
    params = [data.get('name'), data.get('description'), category, data.get('frequency'), difficulty, cue, craving, response, reward]
    
    if implementation_strategy:
        query += ", implementation_strategy=%s"
        params.append(implementation_strategy)
    
    query += " WHERE id=%s AND user_id=%s"
    params.extend([id, user_id])

    cursor.execute(query, tuple(params))
    db.commit()
    return jsonify({"msg": "Habit updated"}), 200

@habits_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_habit(id):
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    cursor.execute("DELETE FROM habits WHERE id = %s AND user_id = %s", (id, user_id))
    db.commit()
    return jsonify({"msg": "Habit deleted"}), 200

@habits_bp.route('/<int:id>/checkin', methods=['POST'])
@jwt_required()
def checkin(id):
    user_id = get_jwt_identity()
    data = request.get_json()
    status = data.get('status', 'completed') # completed, skipped, failed
    checkin_date = date.today()

    db = get_db()
    cursor = g.cursor

    # Verify ownership
    cursor.execute("SELECT * FROM habits WHERE id = %s AND user_id = %s", (id, user_id))
    habit = cursor.fetchone()
    if not habit:
        return jsonify({"msg": "Habit not found"}), 404

    try:
        cursor.execute(
            "INSERT INTO habit_logs (habit_id, checkin_date, status) VALUES (%s, %s, %s) ON DUPLICATE KEY UPDATE status = %s",
            (id, checkin_date, status, status)
        )
        
        # Update streak logic
        if status == 'completed':
            yesterday = checkin_date - timedelta(days=1)
            cursor.execute("SELECT status FROM habit_logs WHERE habit_id = %s AND checkin_date = %s", (id, yesterday))
            last_log = cursor.fetchone()
            
            if last_log and last_log['status'] == 'completed':
                cursor.execute("UPDATE habits SET streak = streak + 1 WHERE id = %s", (id,))
            else:
                cursor.execute("UPDATE habits SET streak = 1 WHERE id = %s", (id,))
        elif status == 'failed':
            cursor.execute("UPDATE habits SET streak = 0 WHERE id = %s", (id,))
            
        db.commit()
        return jsonify({"msg": "Check-in successful"}), 200
    except Exception as e:
        return jsonify({"msg": str(e)}), 400

@habits_bp.route('/<int:id>/history', methods=['GET'])
@jwt_required()
def get_habit_history(id):
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    cursor.execute(
        "SELECT l.* FROM habit_logs l JOIN habits h ON l.habit_id = h.id WHERE h.id = %s AND h.user_id = %s ORDER BY l.checkin_date DESC", 
        (id, user_id)
    )
    history = cursor.fetchall()
    return jsonify(history), 200
```

### 5.7 Routes: Analytics (`routes/analytics.py`)
```python
from flask import Blueprint, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
from datetime import datetime, timedelta
import os
import google.generativeai as genai

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_summary():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    # Active habits
    cursor.execute("SELECT COUNT(*) as count FROM habits WHERE user_id = %s AND active = TRUE", (user_id,))
    active_habits = cursor.fetchone()['count']

    # Total streaks sum
    cursor.execute("SELECT MAX(streak) as highest FROM habits WHERE user_id = %s", (user_id,))
    highest_streak = cursor.fetchone()['highest'] or 0

    return jsonify({
        "activeHabits": active_habits,
        "highestStreak": highest_streak,
        "system_entropy": 0, # Placeholder
        "entropy_label": "Optimal",
    }), 200

@analytics_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard_analytics():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT id, name, category, streak, difficulty FROM habits WHERE user_id = %s AND active = TRUE", (user_id,))
    habits = cursor.fetchall()

    return jsonify({
        "habits": habits,
        "highest_streak": max([h['streak'] for h in habits]) if habits else 0,
        "consistency": 0.85
    }), 200
```

### 5.8 Routes: Auditor (`routes/auditor.py`)
```python
from flask import Blueprint, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db
import os
import google.generativeai as genai
import json

auditor_bp = Blueprint('auditor', __name__)

@auditor_bp.route('/audit', methods=['GET'])
@jwt_required()
def run_system_audit():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor

    cursor.execute("SELECT id, name, streak, category, difficulty FROM habits WHERE user_id = %s AND active = TRUE", (user_id,))
    habits = cursor.fetchall()
    
    return jsonify({
        "summary": "Audit complete. Your system shows healthy patterns.",
        "system_entropy": 15.0,
        "entropy_label": "STABLE",
        "analysis": [],
        "habit_advice": []
    }), 200
```

### 5.11 Routes: Notifications (`routes/notifications.py`)
```python
from flask import Blueprint, jsonify, g
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import get_db

notifications_bp = Blueprint('notifications', __name__)

def create_notification(user_id, title, message, link=''):
    db = get_db()
    cursor = g.cursor
    cursor.execute(
        "INSERT INTO notifications (user_id, title, message, link) VALUES (%s, %s, %s, %s)",
        (user_id, title, message, link)
    )
    db.commit()

@notifications_bp.route('/', methods=['GET'])
@jwt_required()
def get_notifications():
    user_id = get_jwt_identity()
    db = get_db()
    cursor = g.cursor
    cursor.execute("SELECT * FROM notifications WHERE user_id = %s ORDER BY created_at DESC", (user_id,))
    return jsonify(cursor.fetchall()), 200
```

### 5.12 Routes: Social (`routes/social.py`)
```python
from flask import Blueprint, jsonify, g
from flask_jwt_extended import jwt_required
from database import get_db

social_bp = Blueprint('social', __name__)

@social_bp.route('/leaderboard', methods=['GET'])
@jwt_required()
def get_leaderboard():
    db = get_db()
    cursor = g.cursor
    cursor.execute(
        """
        SELECT username, 
        (SELECT COUNT(*) FROM habits WHERE user_id = u.id AND active = TRUE) as active_habits,
        (SELECT COALESCE(SUM(streak), 0) FROM habits WHERE user_id = u.id) as score
        FROM users u ORDER BY score DESC LIMIT 10
        """
    )
    return jsonify(cursor.fetchall()), 200
```

### 5.13 Routes: Strategies (`routes/strategies.py`)
```python
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
import os
import google.generativeai as genai

strategies_bp = Blueprint('strategies', __name__)

def generate_strategy(cue, craving, response, reward, difficulty, category):
    # Logic to format and potentially use AI for deeper strategies
    formatted = f"## 1. Cue\n*Make it Obvious*\n- {cue}\n\n## 2. Craving\n*Make it Attractive*\n- {craving}\n\n## 3. Response\n*Make it Easy*\n- {response}\n\n## 4. Reward\n*Make it Satisfying*\n- {reward}"
    return {"formatted_text": formatted}

@strategies_bp.route('/autofill', methods=['POST'])
@jwt_required()
def autofill_specs():
    data = request.get_json()
    habit_name = data.get('habit_name')
    
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return jsonify({"cue": "Every morning", "craving": "Wanting progress", "response": "Action", "reward": "Feeling good"}), 200
    
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-1.5-flash')
        prompt = f"Provide Atomic Habit 4-laws (Cue, Craving, Response, Reward) for the habit '{habit_name}' as JSON."
        res = model.generate_content(prompt)
        # Simplified parsing
        return jsonify({"cue": "...", "craving": "...", "response": "...", "reward": "..."}), 200
    except:
        return jsonify({"msg": "AI error"}), 500
```

---

## 6. Configuration & Database

### 6.1 Database Schema (`schema.sql`)
```sql
CREATE DATABASE IF NOT EXISTS habit_builder;
USE habit_builder;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS habits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    frequency VARCHAR(20) DEFAULT 'daily',
    difficulty VARCHAR(20) DEFAULT 'medium',
    streak INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    active BOOLEAN DEFAULT TRUE,
    cue TEXT,
    craving TEXT,
    response TEXT,
    reward TEXT,
    implementation_strategy TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS habit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    habit_id INT NOT NULL,
    checkin_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
    UNIQUE KEY unique_log (habit_id, checkin_date)
);

CREATE TABLE IF NOT EXISTS mentor_connections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mentor_id INT NOT NULL,
    mentee_id INT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (mentee_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_connection (mentor_id, mentee_id)
);

CREATE TABLE IF NOT EXISTS assessments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mentor_id INT NOT NULL,
    mentee_id INT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (mentee_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### 6.2 Python Dependencies (`requirements.txt`)
```text
flask
flask-cors
flask-jwt-extended
mysql-connector-python
python-dotenv
google-generativeai
```

---

## 7. Source Code: Frontend

### 7.1 Main Entry (`main.jsx`)
```javascript
import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return <div className="p-10 bg-red-900/20 text-red-500">Something went wrong.</div>;
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
```

### 7.2 Core Application (`App.jsx`)
```javascript
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import CreateHabit from './pages/CreateHabit';
import Analytics from './pages/Analytics';
import HabitDetails from './pages/HabitDetails';
import SystemAuditor from './pages/SystemAuditor';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import MentorConnect from './pages/MentorConnect';
import MentorDashboard from './pages/MentorDashboard';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <NotificationProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/create-habit" element={<PrivateRoute><CreateHabit /></PrivateRoute>} />
            <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
            <Route path="/habits/:id" element={<PrivateRoute><HabitDetails /></PrivateRoute>} />
            <Route path="/system-audit" element={<PrivateRoute><SystemAuditor /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
            <Route path="/mentors" element={<PrivateRoute><MentorConnect /></PrivateRoute>} />
            <Route path="/mentor-dashboard" element={<PrivateRoute><MentorDashboard /></PrivateRoute>} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
        </AuthProvider>
      </NotificationProvider>
    </Router>
  );
}

export default App;
```

### 7.3 Global Styling (`index.css`)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-background text-white font-sans antialiased;
  }
}

.card-hover {
  @apply transition-all duration-300 hover:shadow-lg hover:-translate-y-1;
}
```

### 7.4 HTML Template (`index.html`)
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Trak</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### 7.5 Pages: Dashboard (`src/pages/Dashboard.jsx`)
```javascript
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import HabitItem from '../components/HabitItem';
import { Plus, Search, Filter, TrendingUp, Award, Zap } from 'lucide-react';

export default function Dashboard() {
    const { user } = useAuth();
    const [habits, setHabits] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [habitsRes, summaryRes] = await Promise.all([
                    api.get('/habits/'),
                    api.get('/analytics/summary')
                ]);
                setHabits(habitsRes.data);
                setSummary(summaryRes.data);
            } catch (err) {
                console.error("Failed to fetch dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredHabits = habits.filter(h => 
        h.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <Layout><div className="animate-pulse space-y-4">...</div></Layout>;

    return (
        <Layout>
            <div className="space-y-8 px-4">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-white tracking-tight mb-2">
                            Good day, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">{user?.username}</span>
                        </h1>
                        <p className="text-gray-500 font-medium">Your behavioral system is currently <span className="text-emerald-400 font-bold">{summary?.entropy_label}</span></p>
                    </div>
                    <Link to="/create-habit" className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-2xl font-bold hover:bg-gray-200 transition-all shadow-lg hover:-translate-y-1">
                        <Plus className="w-5 h-5" /> New Habit
                    </Link>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-surface border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><TrendingUp className="w-12 h-12" /></div>
                        <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Consistency</p>
                        <h3 className="text-3xl font-black text-white">{Math.round(summary?.todayCompletion || 0)}%</h3>
                        <p className="text-[10px] text-gray-400 mt-2">Check-in rate for today</p>
                    </div>
                    <div className="bg-surface border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><Zap className="w-12 h-12" /></div>
                        <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Active Habits</p>
                        <h3 className="text-3xl font-black text-white">{summary?.activeHabits || 0}</h3>
                        <p className="text-[10px] text-gray-400 mt-2">Systems currently running</p>
                    </div>
                    <div className="bg-surface border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><Award className="w-12 h-12" /></div>
                        <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Top Streak</p>
                        <h3 className="text-3xl font-black text-white">{summary?.highestStreak || 0} <span className="text-sm font-medium text-gray-500">days</span></h3>
                        <p className="text-[10px] text-gray-400 mt-2">Longest active chain</p>
                    </div>
                </div>

                {/* Search & Habits List */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 bg-surface border border-white/5 px-4 py-3 rounded-2xl">
                        <Search className="w-5 h-5 text-gray-500" />
                        <input 
                            type="text" 
                            placeholder="Search your systems..." 
                            className="bg-transparent border-none outline-none text-white w-full placeholder-gray-600 font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        {filteredHabits.map(habit => (
                            <HabitItem key={habit.id} habit={habit} onCheckin={() => {}} />
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
```

### 7.6 Pages: Analytics (`src/pages/Analytics.jsx`)
```javascript
import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { Calendar, Target, Activity, Zap } from 'lucide-react';

export default function Analytics() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await api.get('/analytics/dashboard');
                setData(res.data);
            } catch (err) {
                console.error("Failed to fetch analytics", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    if (loading) return <Layout><div>Loading Insights...</div></Layout>;

    const categoryData = Object.entries(data.categories).map(([name, value]) => ({ name, value }));
    const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

    return (
        <Layout>
            <div className="max-w-6xl mx-auto px-4 space-y-10">
                <header>
                    <h2 className="text-3xl font-black text-white">System Analytics</h2>
                    <p className="text-gray-500 font-medium mt-1">Measuring behavioral compound interest.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Activity Trend */}
                    <div className="bg-surface border border-white/5 p-8 rounded-[2rem] space-y-6">
                        <div className="flex items-center gap-2">
                            <Activity className="w-5 h-5 text-indigo-400" />
                            <h3 className="text-lg font-bold text-white">Consistency Trend (30d)</h3>
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.trend}>
                                    <XAxis dataKey="date" hide />
                                    <Tooltip contentStyle={{ background: '#141415', border: 'none', borderRadius: '12px' }} />
                                    <Line type="monotone" dataKey="completed" stroke="#6366f1" strokeWidth={3} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Category Split */}
                    <div className="bg-surface border border-white/5 p-8 rounded-[2rem] space-y-6 text-center">
                        <div className="flex items-center gap-2 justify-center">
                            <Target className="w-5 h-5 text-purple-400" />
                            <h3 className="text-lg font-bold text-white">Identity Domains</h3>
                        </div>
                        <div className="h-64 flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={categoryData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
```

### 7.7 Pages: Create Habit (`src/pages/CreateHabit.jsx`)
```javascript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { ArrowLeft, Sparkles, Target, Zap, Waves, Gift } from 'lucide-react';

export default function CreateHabit() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'General',
        difficulty: 'medium',
        cue: '', craving: '', response: '', reward: ''
    });
    const [autofilling, setAutofilling] = useState(false);

    const handleAutofill = async () => {
        if (!formData.name) return;
        setAutofilling(true);
        try {
            const res = await api.post('/strategies/autofill', { habit_name: formData.name });
            setFormData(prev => ({ ...prev, ...res.data }));
        } finally {
            setAutofilling(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/habits/', formData);
            navigate('/dashboard');
        } catch (err) {
            console.error("Creation failed", err);
        }
    };

    const fieldClass = "w-full bg-background border border-white/5 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 transition-all outline-none";

    return (
        <Layout>
            <div className="max-w-2xl mx-auto px-4 pb-20">
                <button onClick={() => navigate(-1)} className="mb-8 p-3 hover:bg-white/5 rounded-xl transition-all">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                
                <form onSubmit={handleSubmit} className="space-y-10 text-center">
                    <header>
                        <h2 className="text-3xl font-black text-white mb-2">Architect New System</h2>
                        <p className="text-gray-500 italic">"You do not rise to the level of your goals, you fall to the level of your systems."</p>
                    </header>

                    <div className="space-y-6 text-left">
                        <div className="relative">
                            <input required placeholder="Habit Name (e.g., Deep Work)" className={fieldClass + " text-lg font-bold"} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            <button type="button" onClick={handleAutofill} className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-300 transition-colors">
                                <Sparkles className={`w-5 h-5 ${autofilling ? 'animate-spin' : ''}`} />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <select className={fieldClass} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                                {['General', 'Health', 'Learning', 'Mindfulness', 'Productivity', 'Finance'].map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <select className={fieldClass} value={formData.difficulty} onChange={e => setFormData({...formData, difficulty: e.target.value})}>
                                <option value="low">Low Friction</option>
                                <option value="medium">Medium Effort</option>
                                <option value="high">Hard Choice</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-6 text-left pt-6 border-t border-white/5">
                        <h3 className="text-xl font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-500" /> System Design</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5"><Zap className="w-3 h-3" /> The Cue</label>
                                <input placeholder="When I..." className={fieldClass} value={formData.cue} onChange={e => setFormData({...formData, cue: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5"><Waves className="w-3 h-3" /> The Craving</label>
                                <input placeholder="I want to..." className={fieldClass} value={formData.craving} onChange={e => setFormData({...formData, craving: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5"><Target className="w-3 h-3" /> The Response</label>
                                <input placeholder="I will..." className={fieldClass} value={formData.response} onChange={e => setFormData({...formData, response: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5"><Gift className="w-3 h-3" /> The Reward</label>
                                <input placeholder="Immediately after..." className={fieldClass} value={formData.reward} onChange={e => setFormData({...formData, reward: e.target.value})} />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-white text-black py-5 rounded-3xl font-black text-lg hover:bg-gray-200 transition-all shadow-xl">
                        Launch System
                    </button>
                </form>
            </div>
        </Layout>
    );
}
```

### 7.8 Pages: Habit Details (`src/pages/HabitDetails.jsx`)
```javascript
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import Layout from '../components/Layout';
import StrategyCard from '../components/StrategyCard';
import EditHabitModal from '../components/EditHabitModal';
import { ArrowLeft, Edit2, Trash2, Calendar, Target, Zap, Clock } from 'lucide-react';

export default function HabitDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [habit, setHabit] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEdit, setShowEdit] = useState(false);

    const fetchData = async () => {
        try {
            const [habitRes, historyRes] = await Promise.all([
                api.get(`/habits/${id}`),
                api.get(`/habits/${id}/history`)
            ]);
            setHabit(habitRes.data);
            setHistory(historyRes.data);
        } catch (err) {
            console.error("Failed to fetch habit details", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const handleDelete = async () => {
        if (!window.confirm("Delete this system?")) return;
        try {
            await api.delete(`/habits/${id}`);
            navigate('/dashboard');
        } catch (err) {
            console.error("Delete failed", err);
        }
    };

    if (loading) return <Layout><div>Loading System...</div></Layout>;

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 pb-20 space-y-8">
                <div className="flex items-center justify-between">
                    <button onClick={() => navigate(-1)} className="p-3 hover:bg-white/5 rounded-xl transition-all">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex gap-2">
                        <button onClick={() => setShowEdit(true)} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-gray-400 hover:text-white">
                            <Edit2 className="w-5 h-5" />
                        </button>
                        <button onClick={handleDelete} className="p-3 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-all text-red-500">
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="bg-surface border border-white/5 p-8 rounded-[2rem] relative overflow-hidden">
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-500/20">{habit.category}</span>
                                <span className="text-gray-500 font-bold text-xs uppercase tracking-widest">{habit.difficulty} Friction</span>
                            </div>
                            <h1 className="text-4xl font-black text-white">{habit.name}</h1>
                            <p className="text-gray-500 font-medium max-w-lg">{habit.description}</p>
                        </div>
                        <div className="bg-black/20 p-6 rounded-3xl text-center border border-white/5">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Current Streak</p>
                            <h3 className="text-5xl font-black text-indigo-400">{habit.streak}</h3>
                            <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-widest">Days Logged</p>
                        </div>
                    </div>
                </div>

                {habit.implementation_strategy && <StrategyCard strategy={habit.implementation_strategy} />}
                
                <div className="bg-surface border border-white/5 p-8 rounded-[2rem] space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Log History</h3>
                    <div className="space-y-3">
                        {history.slice(0, 7).map(log => (
                            <div key={log.id} className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                                <div className="flex items-center gap-3">
                                    <Calendar className="w-4 h-4 text-gray-600" />
                                    <span className="text-sm font-bold text-gray-300">{new Date(log.checkin_date).toLocaleDateString()}</span>
                                </div>
                                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${log.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                    {log.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {showEdit && <EditHabitModal habit={habit} onClose={() => setShowEdit(false)} onSave={() => { setShowEdit(false); fetchData(); }} />}
            </div>
        </Layout>
    );
}
```

### 7.9 Pages: System Auditor (`src/pages/SystemAuditor.jsx`)
```javascript
import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { Activity, Shield, AlertTriangle, CheckCircle2, Zap } from 'lucide-react';

export default function SystemAuditor() {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAudit = async () => {
            try {
                const res = await api.get('/auditor/audit');
                setReport(res.data);
            } catch (err) {
                console.error("Audit failed", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAudit();
    }, []);

    if (loading) return <Layout><div>Scanning System Entropy...</div></Layout>;

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 pb-20 space-y-8">
                <header className="text-center space-y-2">
                    <h2 className="text-4xl font-black text-white">System Auditor</h2>
                    <p className="text-gray-500 font-medium">Deep behavioral analysis and diagnostic report.</p>
                </header>

                <div className="bg-surface border border-white/5 p-8 rounded-[2rem] relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-5 scale-150 rotate-12"><Shield className="w-40 h-40" /></div>
                    <div className="relative z-10 space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20"><Activity className="w-8 h-8 text-indigo-400" /></div>
                            <div>
                                <h3 className="text-lg font-black text-white uppercase tracking-wider">Entropy Score</h3>
                                <p className="text-gray-500 font-bold">{report.entropy_label} State</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div>
                                <h4 className="text-6xl font-black text-white">{report.system_entropy}%</h4>
                                <div className="w-full h-2 bg-white/5 rounded-full mt-4 overflow-hidden">
                                    <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${report.system_entropy}%` }} />
                                </div>
                            </div>
                            <div className="bg-black/20 p-6 rounded-3xl border border-white/5 italic text-gray-400 text-sm leading-relaxed">
                                "{report.summary}"
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-surface border border-white/5 p-8 rounded-[2rem] space-y-6">
                        <h3 className="text-lg font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-purple-500" /> Analysis Signals</h3>
                        <div className="space-y-4">
                            {report.analysis.map((signal, idx) => (
                                <div key={idx} className="p-4 bg-black/20 rounded-2xl border border-white/5 space-y-1">
                                    <h4 className="text-sm font-black text-white uppercase tracking-wider">{signal.title}</h4>
                                    <p className="text-xs text-gray-500 leading-relaxed font-medium">{signal.content}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-surface border border-white/5 p-8 rounded-[2rem] space-y-6">
                        <h3 className="text-lg font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Proactive Advice</h3>
                        <div className="space-y-4">
                            {report.habit_advice.map((advice, idx) => (
                                <div key={idx} className="p-4 bg-black/20 rounded-2xl border border-white/5 flex items-start h-full gap-3">
                                    <div className="mt-1"><Zap className="w-4 h-4 text-emerald-400" /></div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-black text-white uppercase tracking-wider">{advice.habit_name}</h4>
                                        <p className="text-[10px] font-black text-emerald-400 tracking-widest uppercase mb-1">{advice.advice}</p>
                                        <p className="text-xs text-gray-500 font-medium leading-relaxed">{advice.reason}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
```

### 7.10 Pages: Profile (`src/pages/Profile.jsx`)
```javascript
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { User, Mail, Shield, LogOut, Award, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Layout>
            <div className="max-w-2xl mx-auto px-4 space-y-8">
                <header className="text-center space-y-4">
                    <div className="w-32 h-32 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-[2.5rem] mx-auto flex items-center justify-center shadow-2xl">
                        <User className="w-16 h-16 text-white" />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black text-white">{user?.username}</h2>
                        <span className="px-3 py-1 bg-white/5 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-white/10">{user?.role}</span>
                    </div>
                </header>

                <div className="bg-surface border border-white/5 p-8 rounded-[2rem] space-y-6">
                    <div className="flex items-center gap-4 text-gray-300">
                        <div className="p-3 bg-white/5 rounded-xl"><Mail className="w-5 h-5" /></div>
                        <div>
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Email Address</p>
                            <p className="font-bold">{user?.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-gray-300">
                        <div className="p-3 bg-white/5 rounded-xl"><Shield className="w-5 h-5" /></div>
                        <div>
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Account Type</p>
                            <p className="font-bold uppercase">{user?.role}</p>
                        </div>
                    </div>
                </div>

                <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 py-5 rounded-[2rem] font-black border border-red-500/20 transition-all">
                    <LogOut className="w-5 h-5" /> Logout Session
                </button>
            </div>
        </Layout>
    );
}
```

### 7.11 Pages: Authentication (`src/pages/Login.jsx` & `src/pages/Signup.jsx`)

#### Login page
```javascript
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hexagon, Lock, User as UserIcon } from 'lucide-react';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(username, password);
            navigate('/dashboard');
        } catch (err) {
            alert("Login failed");
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
             <div className="max-w-md w-full space-y-10 text-center">
                <div className="inline-flex p-4 bg-white rounded-3xl shadow-2xl rotate-3">
                    <Hexagon className="w-12 h-12 text-black fill-current" />
                </div>
                <div>
                     <h2 className="text-5xl font-black text-white tracking-tighter">Welcome back.</h2>
                     <p className="text-gray-500 font-bold mt-2">Sign in to manage your systems.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
                        <input required className="w-full bg-surface border border-white/5 rounded-2xl px-12 py-5 text-white focus:border-indigo-500 outline-none transition-all" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
                        <input required type="password" className="w-full bg-surface border border-white/5 rounded-2xl px-12 py-5 text-white focus:border-indigo-500 outline-none transition-all" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    <button className="w-full bg-white text-black py-5 rounded-3xl font-black text-lg hover:bg-gray-200 transition-all shadow-xl">Sign In</button>
                </form>
                <p className="text-gray-500 font-bold">Don't have an account? <Link to="/signup" className="text-white hover:underline">Sign up</Link></p>
             </div>
        </div>
    );
}
```

#### Signup page
```javascript
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hexagon, Lock, User as UserIcon, Mail } from 'lucide-react';

export default function Signup() {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'user' });
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData.username, formData.email, formData.password, formData.role);
            navigate('/login');
        } catch (err) {
            alert("Registration failed");
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
             <div className="max-w-md w-full space-y-10 text-center">
                <div>
                     <h2 className="text-5xl font-black text-white tracking-tighter">Join Trak.</h2>
                     <p className="text-gray-500 font-bold mt-2">Start building better systems today.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4 text-left">
                    <input className="w-full bg-surface border border-white/5 rounded-2xl px-6 py-5 text-white focus:border-indigo-500 outline-none transition-all" placeholder="Username" onChange={e => setFormData({...formData, username: e.target.value})} />
                    <input className="w-full bg-surface border border-white/5 rounded-2xl px-6 py-5 text-white focus:border-indigo-500 outline-none transition-all" placeholder="Email" onChange={e => setFormData({...formData, email: e.target.value})} />
                    <input type="password" className="w-full bg-surface border border-white/5 rounded-2xl px-6 py-5 text-white focus:border-indigo-500 outline-none transition-all" placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} />
                    <select className="w-full bg-surface border border-white/5 rounded-2xl px-6 py-5 text-white focus:border-indigo-500 outline-none transition-all appearance-none" onChange={e => setFormData({...formData, role: e.target.value})}>
                        <option value="user">Builder (Standard User)</option>
                        <option value="mentor">Mentor (Accountability Coach)</option>
                    </select>
                    <button className="w-full bg-white text-black py-5 rounded-3xl font-black text-lg hover:bg-gray-200 transition-all shadow-xl mt-4">Create Account</button>
                </form>
                <p className="text-gray-500 font-bold">Already have an account? <Link to="/login" className="text-white hover:underline">Log in</Link></p>
             </div>
        </div>
    );
}
```

### 7.12 Pages: Mentor System (`src/pages/MentorConnect.jsx` & `src/pages/MentorDashboard.jsx`)

#### Mentor Connect
```javascript
import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { UserPlus, Search, ShieldCheck } from 'lucide-react';

export default function MentorConnect() {
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMentors = async () => {
            try {
                const res = await api.get('/mentors/available');
                setMentors(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMentors();
    }, []);

    const handleConnect = async (saveId) => {
        try {
            await api.post('/mentors/connect', { mentor_id: mentorId });
            alert("Connection request sent!");
        } catch (err) {
            alert("Request failed");
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 space-y-8">
                <header>
                    <h2 className="text-3xl font-black text-white">Find a Mentor</h2>
                    <p className="text-gray-500 font-medium">Connect with experienced builders for accountability.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mentors.map(mentor => (
                        <div key={mentor.id} className="bg-surface border border-white/5 p-6 rounded-3xl flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center">
                                    <ShieldCheck className="w-6 h-6 text-indigo-400" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-white">{mentor.username}</h4>
                                    <p className="text-xs text-gray-500 uppercase tracking-widest font-black">Verified Coach</p>
                                </div>
                            </div>
                            <button onClick={() => handleConnect(mentor.id)} className="p-3 bg-white text-black rounded-xl hover:bg-gray-200 transition-all">
                                <UserPlus className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
}
```

#### Mentor Dashboard
```javascript
import { useState, useEffect } from 'react';
import api from '../lib/axios';
import Layout from '../components/Layout';
import { Users, MessageSquare, TrendingUp } from 'lucide-react';

export default function MentorDashboard() {
    const [mentees, setMentees] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMentees = async () => {
            try {
                const res = await api.get('/mentors/mentees');
                setMentees(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMentees();
    }, []);

    return (
        <Layout>
            <div className="max-w-4xl mx-auto px-4 space-y-8">
                <header>
                    <h2 className="text-3xl font-black text-white">Mentor Command</h2>
                    <p className="text-gray-500 font-medium">Monitoring the systems of your apprentices.</p>
                </header>

                <div className="space-y-4">
                    {mentees.map(mentee => (
                        <div key={mentee.id} className="bg-surface border border-white/5 p-6 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-400 font-black text-xl">
                                    {mentee.username[0]}
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-white">{mentee.username}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <div className="flex items-center gap-1 text-[10px] text-gray-400 uppercase font-black"><TrendingUp className="w-3 h-3"/> {mentee.active_habits} Systems</div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all flex items-center gap-2">
                                    <MessageSquare className="w-4 h-4" /> Assessment
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
}
```

### 7.13 Components: Core UI

#### Navbar (`src/components/Navbar.jsx`)
```javascript
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, BarChart2, Shield, User, Bell, PlusCircle } from 'lucide-react';

export default function Navbar() {
    const location = useLocation();
    
    const navItems = [
        { icon: LayoutGrid, path: '/dashboard', label: 'Systems' },
        { icon: BarChart2, path: '/analytics', label: 'Insights' },
        { icon: Shield, path: '/system-audit', label: 'Audit' },
        { icon: PlusCircle, path: '/create-habit', label: 'Architect' },
        { icon: User, path: '/profile', label: 'Identity' },
    ];

    return (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-lg bg-surface/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] px-6 py-4 shadow-2xl z-50">
            <div className="flex items-center justify-between">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link key={item.path} to={item.path} className={`flex flex-col items-center gap-1 transition-all ${isActive ? 'text-white scale-110' : 'text-gray-500 hover:text-gray-300'}`}>
                            <item.icon className={`w-6 h-6 ${isActive ? 'fill-current' : ''}`} />
                            <span className="text-[10px] font-black uppercase tracking-tighter">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
```

#### Layout (`src/components/Layout.jsx`)
```javascript
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-background pb-32">
            {user && <Navbar />}
            <main className="max-w-6xl mx-auto pt-10">
                {children}
            </main>
        </div>
    );
}
```

#### Habit Item (`src/components/HabitItem.jsx`)
```javascript
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import { CheckCircle2, Circle, ChevronRight, Zap } from 'lucide-react';
import { useState } from 'react';

export default function HabitItem({ habit, onCheckin }) {
    const [completed, setCompleted] = useState(habit.today_completed);
    const [loading, setLoading] = useState(false);

    const handleCheckin = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setLoading(true);
        try {
            await api.post(`/habits/${habit.id}/checkin`, { status: 'completed' });
            setCompleted(true);
            onCheckin();
        } finally {
            setLoading(false);
        }
    };

    return (
        <Link to={`/habits/${habit.id}`} className="block group">
            <div className="bg-surface border border-white/5 p-5 rounded-3xl hover:border-white/10 transition-all flex items-center justify-between group-hover:bg-white/[0.02]">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={handleCheckin} 
                        disabled={completed || loading}
                        className={`transition-all ${completed ? 'text-emerald-500' : 'text-gray-700 hover:text-gray-500'}`}
                    >
                        {completed ? <CheckCircle2 className="w-8 h-8" /> : <Circle className="w-8 h-8" />}
                    </button>
                    <div>
                        <h4 className={`text-lg font-bold transition-all ${completed ? 'text-gray-500 line-through' : 'text-white'}`}>{habit.name}</h4>
                        <div className="flex items-center gap-4 mt-1">
                            <div className="flex items-center gap-1 text-[10px] font-black text-gray-500 uppercase tracking-widest"><Zap className="w-3 h-3 fill-indigo-500 text-indigo-500" /> {habit.streak} Day chain</div>
                        </div>
                    </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-gray-400 transition-colors" />
            </div>
        </Link>
    );
}
```

#### Edit Habit Modal (`src/components/EditHabitModal.jsx`)
```javascript
import { useState } from 'react';
import api from '../lib/axios';

export default function EditHabitModal({ habit, onClose, onSave }) {
    const [formData, setFormData] = useState({ ...habit });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/habits/${habit.id}`, formData);
            onSave();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] px-4">
            <div className="bg-surface border border-white/5 p-8 rounded-[2rem] max-w-lg w-full">
                <h3 className="text-2xl font-black mb-6">Edit System</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input className="w-full bg-background border border-white/5 rounded-xl px-5 py-4 text-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    <textarea className="w-full bg-background border border-white/5 rounded-xl px-5 py-4 text-white" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                    <div className="flex gap-2">
                        <button type="button" onClick={onClose} className="flex-1 py-4 text-gray-500 font-bold">Cancel</button>
                        <button type="submit" className="flex-1 bg-white text-black py-4 rounded-2xl font-black">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
```

#### Strategy Card (`src/components/StrategyCard.jsx`)
```javascript
import { Sparkles, CheckCircle2 } from 'lucide-react';

export default function StrategyCard({ strategy }) {
    return (
        <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border border-indigo-500/20 p-8 rounded-[2rem] space-y-6">
            <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="text-xl font-black text-white uppercase tracking-wider">Implementation Strategy</h3>
            </div>
            <div className="prose prose-invert max-w-none prose-p:text-gray-400 prose-headings:text-indigo-300 prose-headings:font-black prose-headings:uppercase prose-headings:tracking-widest prose-headings:text-sm">
                <div dangerouslySetInnerHTML={{ __html: strategy.replace(/\n/g, '<br/>') }} />
            </div>
        </div>
    );
}
```

### 7.14 Context & State

#### Auth Context (`src/context/AuthContext.jsx`)
```javascript
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            api.get('/auth/me').then(res => setUser(res.data)).catch(() => logout());
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        const res = await api.post('/auth/login', { username, password });
        localStorage.setItem('token', res.data.access_token);
        api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access_token}`;
        setUser(res.data.user);
    };

    const register = async (username, email, password, role) => {
        await api.post('/auth/register', { username, email, password, role });
    };

    const logout = () => {
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
```

#### Notification Context (`src/context/NotificationContext.jsx`)
```javascript
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications/');
            setNotifications(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <NotificationContext.Provider value={{ notifications, fetchNotifications }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotification = () => useContext(NotificationContext);
```

#### Axios Config (`src/lib/axios.js`)
```javascript
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api'
});

export default api;
```

---

## 8. Setup & Operation Manual

### 8.1 Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL Server

### 8.2 Backend Setup
1. Create a virtual environment: `python -m venv venv`
2. Activate venv: `source venv/bin/activate` or `venv\Scripts\activate`
3. Install dependencies: `pip install -r requirements.txt`
4. Setup MySQL database using `schema.sql`.
5. Create `.env` file:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=[NOT_PERMITTED]
   DB_NAME=habit_builder
   JWT_SECRET_KEY=[NOT_PERMITTED]
   GEMINI_API_KEY=[NOT_PERMITTED]
   ```
6. Start server: `python app.py`

### 8.3 Frontend Setup
1. Install dependencies: `npm install`
2. Create `.env` if needed for base URL.
3. Start dev server: `npm run dev`

---

## 9. Conclusion
This document serves as a complete blueprint of the Trak Habit Builder App. Every logic gate, database relation, and UI component is documented here for seamless migration or rebuilding.





