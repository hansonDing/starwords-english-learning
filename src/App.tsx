import { Routes, Route } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import Learn from './pages/Learn';
import Progress from './pages/Progress';
import Review from './pages/Review';
import Login from './pages/Login';
import Leaderboard from './pages/Leaderboard';
import DailyVideo from './pages/DailyVideo';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { LocalStorageProvider, useLocalStorage } from './hooks/useLocalStorage';

export default function App() {
  const auth = useAuth();
  const storage = useLocalStorage();

  return (
    <LocalStorageProvider value={storage}>
      <AuthProvider value={auth}>
        <Routes>
          {/* Pages without Layout (full-screen) */}
          <Route path="/login" element={<Login />} />

          {/* Pages with Layout */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/review" element={<Review />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/video" element={<DailyVideo />} />
          </Route>
        </Routes>
      </AuthProvider>
    </LocalStorageProvider>
  );
}
