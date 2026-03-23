@echo off
echo Starting Trak Application...
echo.

REM Start Backend (Flask)
echo [1/2] Starting Backend Server (Port 5000)...
start "Trak Backend" cmd /k "cd backend && python app.py"
timeout /t 3 /nobreak >nul

REM Start Frontend (React + Vite)
echo [2/2] Starting Frontend Server (Port 5174)...
start "Trak Frontend" cmd /k "cd frontend && npm run dev -- --port 5174 --host"

echo.
echo ========================================
echo   Trak is starting up!
echo ========================================
echo   Frontend: http://localhost:5174
echo   Backend:  http://localhost:5000
echo ========================================
echo.
echo Press any key to close this window...
pause >nul
