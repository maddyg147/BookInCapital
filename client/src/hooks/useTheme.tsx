import { useTheme as useThemeContext } from '../context/ThemeContext';

// This hook is just a wrapper around the context for easier access
export function useTheme() {
  return useThemeContext();
}

export default useTheme;
