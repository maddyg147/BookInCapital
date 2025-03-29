import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';

// This component is a redirect to the auth modal with register view
const Register = () => {
  const { setShowAuthModal, setAuthView, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      // If already authenticated, redirect to home
      navigate('/');
    } else {
      // Show the register modal
      setAuthView('register');
      setShowAuthModal(true);
      // Redirect to home (modal will stay open)
      navigate('/');
    }
  }, [isAuthenticated, navigate, setAuthView, setShowAuthModal]);

  return null; // No UI, just handles the redirect and modal opening
};

export default Register;
