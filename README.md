# Trak - Habit Tracking Application

A modern, dark-themed habit tracking app built with React and Flask.

## Quick Start

### Method 1: Using the Batch File (Easiest)
1. **Double-click `start_app.bat`** in the project folder
2. Wait 10 seconds for both servers to start
3. Open **http://localhost:5174** in your browser

### Method 2: Manual Start
Open **TWO** separate terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev -- --port 5174
```

Then open **http://localhost:5174**

## Important Notes

### Why Servers Stop
- Closing terminal windows stops the servers
- Restarting your computer stops the servers
- Syntax errors can crash the dev server

### When "Connection Refused" Appears
This means the frontend server stopped. Just:
1. Double-click `start_app.bat` again
2. Wait 10 seconds
3. Refresh your browser

### Default Credentials
- Username: `abc` or `testuser`
- Password: (whatever you set during registration)

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Flask + MySQL
- **Authentication**: JWT

## Features
- ✅ Dark mode UI
- ✅ Habit tracking with streaks
- ✅ Daily check-ins
- ✅ Analytics dashboard
- ✅ Calendar view
- ✅ Motivational quotes

---

**Need help?** Make sure both servers are running before accessing the app.
