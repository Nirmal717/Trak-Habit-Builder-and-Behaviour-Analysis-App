import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';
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
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <ThemeProvider>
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
      </ThemeProvider>
  </Router>
  );
}

export default App;
