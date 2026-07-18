import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { getMe } from './redux/slices/authSlice';
import { fetchNotifications, addNotification } from './redux/slices/notificationsSlice';
import { initSocket, subscribeToNotifications } from './services/socket';

import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ProfilePage from './pages/ProfilePage';
import PostDetailPage from './pages/PostDetailPage';
import NotificationsPage from './pages/NotificationsPage';
import SearchPage from './pages/SearchPage';
import BookmarksPage from './pages/BookmarksPage';
import ExplorePage from './pages/ExplorePage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

const ProtectedRoute = ({ children }) => {
  const { user } = useSelector((s) => s.auth);
  return user ? children : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }) => {
  const { user } = useSelector((s) => s.auth);
  return !user ? children : <Navigate to="/" replace />;
};

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { mode } = useSelector((s) => s.theme);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
  }, [mode]);

  // Refresh session on load
  useEffect(() => {
    if (user?.token) {
      dispatch(getMe());
      dispatch(fetchNotifications());
    }
  }, [user?.token]);

  // Socket.IO — real-time notifications
  useEffect(() => {
    if (user?._id) {
      initSocket(user._id);
      subscribeToNotifications(user._id, (notification) => {
        dispatch(addNotification(notification));
      });
    }
  }, [user?._id]);

  return (
    <Router>
      <Routes>

        {/* ── Guest-only routes (redirect home if logged in) ── */}
        <Route element={<AuthLayout />}>
          <Route path="/login"          element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register"       element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
          <Route path="/reset-password/:token" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />
        </Route>

        {/* ── Protected app routes ── */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="/"               element={<HomePage />} />
          <Route path="/explore"        element={<ExplorePage />} />
          <Route path="/search"         element={<SearchPage />} />
          <Route path="/notifications"  element={<NotificationsPage />} />
          <Route path="/bookmarks"      element={<BookmarksPage />} />
          <Route path="/settings"       element={<SettingsPage />} />
          <Route path="/post/:id"       element={<PostDetailPage />} />
          <Route path="/profile/:id"    element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme={mode}
      />
    </Router>
  );
}

export default App;
