import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

/**
 * Phase A Hardened Authentication Context
 *
 * Security Guarantees:
 *   • Access tokens live ONLY in React memory (NEVER in localStorage).
 *   • Refresh tokens remain strictly inside backend httpOnly cookies.
 *   • Sessions are restored & validated through POST /refresh-token + GET /me (NEVER blindly trusting localStorage).
 *   • Wrong passwords or backend failures NEVER activate demo authentication.
 *   • Demo mode (MOCK_ROLES / switchRolePreview) is disabled by default and gated strictly
 *     behind `import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEMO_MODE === 'true'`.
 *   • Demo sessions carry NO API token and cannot authenticate against protected backend routes.
 */

export const IS_DEMO_MODE = Boolean(
  import.meta.env.DEV && String(import.meta.env.VITE_ENABLE_DEMO_MODE).toLowerCase() === 'true'
);

const AuthContext = createContext({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  isDemoMode: IS_DEMO_MODE,
  isDemoSession: false,
  login: async () => ({ success: false, error: 'Not initialized' }),
  logout: async () => {},
  switchRolePreview: () => false,
  hasRole: () => false,
  hasPermission: () => false,
});

// Exact 5 DCN Department Roles (ONLY usable when IS_DEMO_MODE === true!)
export const MOCK_ROLES = {
  ADMIN: {
    id: 'USR-ADMIN',
    username: 'admin_dcn',
    email: 'admin.dcn.demo@example.edu',
    firstName: 'Department',
    lastName: 'Administrator',
    role: 'ADMIN',
    status: 'ACTIVE',
    permissions: ['DCN_ADMIN'],
    isDemoSession: true,
  },
  HOD: {
    id: 'USR-HOD',
    username: 'hod_dcn',
    email: 'hod.dcn.demo@example.edu',
    firstName: 'Dr. Kavitha',
    lastName: 'Raman (Demo)',
    role: 'HOD',
    facultyId: 'FAC-01',
    department: 'Computer Networking (DCN)',
    status: 'ACTIVE',
    permissions: ['DCN_HOD'],
    isDemoSession: true,
  },
  TUTOR: {
    id: 'USR-TUT2',
    username: 'tutor_2a',
    email: 'meenakshi.demo@example.edu',
    firstName: 'Ms. Meenakshi',
    lastName: 'P (Demo)',
    role: 'TUTOR',
    facultyId: 'FAC-03',
    assignedClassLabel: 'Second Year (DCN-2A)',
    department: 'Computer Networking (DCN)',
    status: 'ACTIVE',
    permissions: ['DCN_TUTOR'],
    isDemoSession: true,
  },
  TUTOR_1A: {
    id: 'USR-TUT1',
    username: 'tutor_1a',
    email: 'aravindhan.demo@example.edu',
    firstName: 'Mr. Aravindhan',
    lastName: 'S (Demo)',
    role: 'TUTOR',
    facultyId: 'FAC-02',
    assignedClassLabel: 'First Year (DCN-1A)',
    department: 'Computer Networking (DCN)',
    status: 'ACTIVE',
    permissions: ['DCN_TUTOR'],
    isDemoSession: true,
  },
  TUTOR_3A: {
    id: 'USR-TUT3',
    username: 'tutor_3a',
    email: 'prakash.demo@example.edu',
    firstName: 'Mr. Prakash',
    lastName: 'K (Demo)',
    role: 'TUTOR',
    facultyId: 'FAC-04',
    assignedClassLabel: 'Third Year (DCN-3A)',
    department: 'Computer Networking (DCN)',
    status: 'ACTIVE',
    permissions: ['DCN_TUTOR'],
    isDemoSession: true,
  },
  FACULTY: {
    id: 'USR-FAC',
    username: 'faculty_dcn',
    email: 'divya.demo@example.edu',
    firstName: 'Ms. Divya',
    lastName: 'Bharathi N (Demo)',
    role: 'FACULTY',
    facultyId: 'FAC-05',
    department: 'Computer Networking (DCN)',
    status: 'ACTIVE',
    permissions: ['DCN_FACULTY'],
    isDemoSession: true,
  },
  STUDENT: {
    id: 'USR-STU',
    username: 'demo25dcn201',
    email: 'surya.d3@example.edu',
    firstName: 'Surya Prakash',
    lastName: 'K (DEMO)',
    role: 'STUDENT',
    studentId: 'STU-D3',
    registerNumber: 'DEMO25DCN201',
    department: 'Computer Networking (DCN)',
    status: 'ACTIVE',
    permissions: ['DCN_STUDENT'],
    isDemoSession: true,
  },
};

function normalizeRole(role) {
  const code = String(role || '').toUpperCase();
  if (code === 'SUPER_ADMIN' || code === 'ADMIN') return 'ADMIN';
  if (['HOD', 'TUTOR', 'FACULTY', 'STUDENT'].includes(code)) return code;
  return null;
}

function normalizeServerUser(apiUser) {
  if (!apiUser) return null;
  const role = normalizeRole(apiUser.role_code || apiUser.roleCode || apiUser.role);
  if (!role) return null;
  return {
    id: apiUser.id,
    email: apiUser.email,
    firstName: apiUser.first_name || apiUser.firstName || '',
    lastName: apiUser.last_name || apiUser.lastName || '',
    role,
    roleCode: apiUser.role_code || apiUser.roleCode || role,
    status: apiUser.status || 'ACTIVE',
    permissions: Array.isArray(apiUser.permissions) ? apiUser.permissions : [],
    facultyId: apiUser.facultyId || null,
    studentId: apiUser.studentId || null,
    registerNumber: apiUser.registerNumber || null,
    isDemoSession: false,
  };
}

function clearLegacyBrowserAuth() {
  try {
    localStorage.removeItem('studentmodule_token');
    localStorage.removeItem('studentmodule_user');
  } catch {
    // Ignore storage access errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null); // In-memory ONLY — never persisted to localStorage
  const [isLoading, setIsLoading] = useState(true);
  const tokenRef = useRef(null);
  const refreshPromiseRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    tokenRef.current = token;
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const clearSessionState = useCallback(() => {
    setUser(null);
    setToken(null);
    tokenRef.current = null;
    delete axios.defaults.headers.common['Authorization'];
    clearLegacyBrowserAuth();
  }, []);

  const performTokenRefresh = useCallback(async () => {
    if (!refreshPromiseRef.current) {
      refreshPromiseRef.current = axios
        .post('/api/v1/auth/refresh-token', {}, { withCredentials: true, timeout: 6000 })
        .then((res) => {
          const nextToken = res.data?.data?.accessToken;
          if (!nextToken) throw new Error('Refresh response missing access token.');
          setToken(nextToken);
          tokenRef.current = nextToken;
          return nextToken;
        })
        .finally(() => {
          refreshPromiseRef.current = null;
        });
    }
    return refreshPromiseRef.current;
  }, []);

  // Boot check: wipe any tampered legacy localStorage auth and validate via backend cookie + /me
  useEffect(() => {
    let active = true;
    clearLegacyBrowserAuth();

    async function verifyExistingSession() {
      try {
        const freshToken = await performTokenRefresh();
        const meRes = await axios.get('/api/v1/auth/me', {
          headers: { Authorization: `Bearer ${freshToken}` },
          withCredentials: true,
          timeout: 6000,
        });
        const verified = normalizeServerUser(meRes.data?.data);
        if (!active) return;
        if (!verified || verified.status !== 'ACTIVE') {
          clearSessionState();
        } else {
          setUser(verified);
        }
      } catch {
        if (active) clearSessionState();
      } finally {
        if (active) setIsLoading(false);
      }
    }

    verifyExistingSession();
    return () => {
      active = false;
    };
  }, [performTokenRefresh, clearSessionState]);

  // Single-flight Axios 401 refresh interceptor
  useEffect(() => {
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const original = error?.config;
        const status = error?.response?.status;
        const url = String(original?.url || '');
        const isAuthEndpoint =
          url.includes('/auth/login') ||
          url.includes('/auth/refresh-token') ||
          url.includes('/auth/logout') ||
          url.includes('/auth/bootstrap-setup');

        if (
          status === 401 &&
          original &&
          !original._retry &&
          !isAuthEndpoint &&
          !userRef.current?.isDemoSession
        ) {
          original._retry = true;
          try {
            const newToken = await performTokenRefresh();
            original.headers = original.headers || {};
            original.headers.Authorization = `Bearer ${newToken}`;
            return axios(original);
          } catch {
            clearSessionState();
          }
        }
        return Promise.reject(error);
      }
    );
    return () => {
      axios.interceptors.response.eject(interceptorId);
    };
  }, [performTokenRefresh, clearSessionState]);

  const login = useCallback(async (email, password) => {
    const trimmedEmail = String(email || '').trim();
    if (!trimmedEmail || !password) {
      return { success: false, error: 'Email and password are required.' };
    }

    try {
      const res = await axios.post(
        '/api/v1/auth/login',
        { email: trimmedEmail, password },
        { withCredentials: true, timeout: 8000 }
      );
      const apiUser = res.data?.data?.user;
      const accessToken = res.data?.data?.accessToken;
      if (!apiUser || !accessToken) {
        return { success: false, error: 'Authentication server returned an incomplete response.' };
      }
      const normalized = normalizeServerUser(apiUser);
      if (!normalized || normalized.status !== 'ACTIVE') {
        return { success: false, error: 'Account is inactive, unauthorized, or suspended.' };
      }

      clearLegacyBrowserAuth();
      setToken(accessToken);
      tokenRef.current = accessToken;
      setUser(normalized);
      return { success: true, user: normalized };
    } catch (err) {
      // STRICT SECURITY RULE: NEVER fall back to demo accounts on failed login or backend outage!
      const serverMsg = err?.response?.data?.error?.message;
      if (serverMsg) {
        return { success: false, error: serverMsg };
      }
      if (!err?.response) {
        return {
          success: false,
          error: 'Authentication server is unreachable. Please ensure the backend service is running.',
        };
      }
      return { success: false, error: 'Invalid institutional email or password.' };
    }
  }, []);

  const logout = useCallback(async () => {
    const currentToken = tokenRef.current;
    const isDemo = Boolean(userRef.current?.isDemoSession);
    try {
      if (!isDemo) {
        await axios.post(
          '/api/v1/auth/logout',
          {},
          {
            withCredentials: true,
            timeout: 5000,
            headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : undefined,
          }
        );
      }
    } catch {
      // Always complete client-side sign-out even if server is unreachable
    } finally {
      clearSessionState();
    }
  }, [clearSessionState]);

  const switchRolePreview = useCallback((roleKey) => {
    if (!IS_DEMO_MODE) {
      return false;
    }
    const profile = MOCK_ROLES[roleKey];
    if (!profile) return false;
    clearLegacyBrowserAuth();
    setToken(null); // Demo sessions NEVER attach an API Bearer token
    tokenRef.current = null;
    setUser({ ...profile, isDemoSession: true });
    return true;
  }, []);

  const hasRole = useCallback(
    (allowedRoles) => {
      if (!user || (user.status && user.status !== 'ACTIVE')) return false;
      const list = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
      if (list.includes('*')) return true;
      return list.includes(user.role);
    },
    [user]
  );

  const hasPermission = useCallback(
    (permCode) => {
      if (!user || (user.status && user.status !== 'ACTIVE')) return false;
      if (user.role === 'ADMIN') return true;
      return Array.isArray(user.permissions) && user.permissions.includes(permCode);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && (!user.status || user.status === 'ACTIVE')),
        isLoading,
        isDemoMode: IS_DEMO_MODE,
        isDemoSession: Boolean(user?.isDemoSession),
        login,
        logout,
        switchRolePreview,
        hasRole,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
