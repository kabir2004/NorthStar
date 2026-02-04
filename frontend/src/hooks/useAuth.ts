import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/authStore';
import { LoginRequest, RegisterRequest } from '@/types/auth.types';
import {
  OFFLINE_DEMO_EMAIL,
  OFFLINE_DEMO_PASSWORD,
  MOCK_OFFLINE_TOKEN,
} from '@/lib/offline-demo';

const mockOfflineAuthResponse = {
  token: MOCK_OFFLINE_TOKEN,
  refreshToken: 'offline-demo-refresh',
  tokenType: 'Bearer' as const,
  expiresIn: 86400000,
  user: {
    id: 1,
    email: OFFLINE_DEMO_EMAIL,
    firstName: 'Offline',
    lastName: 'Demo',
    currency: 'CAD',
    createdAt: new Date().toISOString(),
  },
};

export function useLogin() {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      if (data.email === OFFLINE_DEMO_EMAIL && data.password === OFFLINE_DEMO_PASSWORD) {
        return mockOfflineAuthResponse;
      }
      return authService.login(data);
    },
    onSuccess: (data) => {
      login(data.token, data.refreshToken, data.user);
      toast.success('Welcome back!');
      navigate('/dashboard');
    },
    onError: () => {
      toast.error('Invalid email or password');
    },
  });
}

export function useRegister() {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: (data) => {
      login(data.token, data.refreshToken, data.user);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    },
    onError: () => {
      toast.error('Registration failed. Please try again.');
    },
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    logout();
    queryClient.clear();
    navigate('/login');
    toast.success('Logged out successfully');
  };
}

export function useCurrentUser() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => authService.getCurrentUser(),
    enabled: isAuthenticated,
  });
}
