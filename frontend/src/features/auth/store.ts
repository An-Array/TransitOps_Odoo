import { create } from 'zustand';

interface AuthState {
  isAuthenticated: boolean;
  role: string | null;
  // Matches the TokenResponse from your FastAPI Swagger
  login: (data: { message?: string; role?: string; access_token?: string }) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  // Initialize state from localStorage so it survives a browser refresh
  isAuthenticated: localStorage.getItem('transitops_auth') === 'true',
  role: localStorage.getItem('transitops_role'),
  
  login: (data) => {
    // Save authentication state
    localStorage.setItem('transitops_auth', 'true');
    
    // Save the role from the FastAPI response! (Fallback to Fleet Manager if undefined during testing)
    const assignedRole = data.role || 'Fleet Manager';
    localStorage.setItem('transitops_role', assignedRole);
    
    // Update the global state so the UI reacts instantly
    set({ isAuthenticated: true, role: assignedRole });
  },
  
  logout: () => {
    // Clear everything on logout
    localStorage.removeItem('transitops_auth');
    localStorage.removeItem('transitops_role');
    set({ isAuthenticated: false, role: null });
  },
}));