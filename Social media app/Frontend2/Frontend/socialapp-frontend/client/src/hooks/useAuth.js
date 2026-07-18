import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';

/**
 * Convenience hook for auth state and actions
 */
const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isOwner = (userId) => user?._id === userId;

  const isFollowing = (userId) =>
    user?.following?.some((f) => f === userId || f?._id === userId);

  return { user, loading, error, handleLogout, isOwner, isFollowing };
};

export default useAuth;
