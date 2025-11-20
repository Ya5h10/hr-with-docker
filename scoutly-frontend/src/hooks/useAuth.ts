import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/authService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Permission } from '@/types/permissions';
import { hasPermission, hasAnyPermission, hasAllPermissions, hasRole, hasAnyRole } from '@/lib/rbac';
import { UserRole } from '@/types';

export const useAuth = () => {
  const { user, token, isAuthenticated, login, logout: storeLogout, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      login(data.user, data.token);
      queryClient.invalidateQueries();
      navigate('/');
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      storeLogout();
      queryClient.clear();
      navigate('/login');
    },
    onError: () => {
      // Even if API call fails, clear local state
      storeLogout();
      queryClient.clear();
      navigate('/login');
    },
  });

  // Get profile query
  const { data: profile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['auth', 'profile'],
    queryFn: authService.getProfile,
    enabled: isAuthenticated && !!token,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: authService.updateProfile,
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: authService.changePassword,
  });

  // Upload avatar mutation
  const uploadAvatarMutation = useMutation({
    mutationFn: authService.uploadAvatar,
    onSuccess: (data) => {
      updateUser({ avatar_url: data.avatar_url });
      queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
    },
  });

  // Permission checking helpers
  const can = (permission: Permission): boolean => {
    return hasPermission(user, permission);
  };

  const canAny = (permissions: Permission[]): boolean => {
    return hasAnyPermission(user, permissions);
  };

  const canAll = (permissions: Permission[]): boolean => {
    return hasAllPermissions(user, permissions);
  };

  const is = (role: UserRole): boolean => {
    return hasRole(user, role);
  };

  const isAnyRole = (roles: UserRole[]): boolean => {
    return hasAnyRole(user, roles);
  };

  return {
    // State
    user,
    token,
    isAuthenticated,
    isLoadingProfile,
    profile,

    // Actions
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    updateProfile: updateProfileMutation.mutate,
    changePassword: changePasswordMutation.mutate,
    uploadAvatar: uploadAvatarMutation.mutate,

    // Mutation states
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    isUpdatingProfile: updateProfileMutation.isPending,
    isChangingPassword: changePasswordMutation.isPending,
    isUploadingAvatar: uploadAvatarMutation.isPending,

    // Errors
    loginError: loginMutation.error,
    updateProfileError: updateProfileMutation.error,
    changePasswordError: changePasswordMutation.error,
    uploadAvatarError: uploadAvatarMutation.error,

    // Permission helpers
    can,
    canAny,
    canAll,
    is,
    isAnyRole,
  };
};

