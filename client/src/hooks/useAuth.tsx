import { useAuth as useAuthContext } from '../context/AuthContext';

// This hook is just a wrapper around the context for easier access
export function useAuth() {
  return useAuthContext();
}

export default useAuth;
