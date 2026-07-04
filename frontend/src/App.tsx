import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Quests from './pages/Quests';
import Skills from './pages/Skills';
import Achievements from './pages/Achievements';
import AnalyticsPage from './pages/AnalyticsPage';
import Challenges from './pages/Challenges';
import { useAuth } from './context/AuthContext';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="quests" element={<Quests />} />
          <Route path="skills" element={<Skills />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="challenges" element={<Challenges />} />
        </Route>
      </Route>
    </Routes>
  );
}
