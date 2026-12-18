import { useMutation, useQuery } from "@tanstack/react-query";
import { authService } from "../../services/authService";
import type { LoginPayload } from "../../types/auth";
import type { RegisterPayload } from "../../services/authService";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import type { ApiError } from "../../types/error";
import useAuthStore from "../../store/authStore";



export const authKeys = {
    me:['me'],
}

export const useLogin = () => {
    const { setUser } = useAuthStore()
    return useMutation({
        mutationFn: (payload: LoginPayload) => authService.login(payload),
        onSuccess: (success) => {
            const user = success?.user
            setUser(user)
            toast.success("login success")
        },
        onError: (error: AxiosError<ApiError>) => {
            toast.error(error?.response?.data?.message || "Login fail")
        }
    })
}


export const useRegister = () => {
    return useMutation({
        mutationFn: (payload: RegisterPayload) =>
            authService.register(payload),

        onSuccess: () => {
            toast.success("Registration successful! Please verify your email.");
        },

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Registration failed"
            );
        }
    })
}
// Verify Email
export const useVerifyEmail = () => {
    return useMutation({
        mutationFn: (token: string) =>
            authService.verifyEmail(token),

        onSuccess: () => {
            toast.success("Email verified successfully!");
        },

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Email verification failed"
            );
        }
    });
};
// Logout
export const useLogout = () => {
    const { setUser } = useAuthStore();

    return useMutation({
        mutationFn: () => authService.logout(),

        onSuccess: () => {
            setUser(null);
            toast.success("Logged out successfully!");
        },

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Logout failed"
            );
        }
    });
};



export const useGetMe = (options?: { enabled?: boolean }) => useQuery({
    queryKey: authKeys.me,
    queryFn: () => authService.me(),
    enabled: options?.enabled ?? true,
})
// Change Password
export const useChangePassword = () => {
    return useMutation({
        mutationFn: (payload: {
            currentPassword: string;
            newPassword: string;
        }) => authService.changePassword(payload),

        onSuccess: () => {
            toast.success("Password changed successfully!");
        },

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Password change failed"
            );
        }
    });
};
// Forgot Password
export const useForgotPassword = () => {
    return useMutation({
        mutationFn: (payload: { email: string }) =>
            authService.forgotPassword(payload),

        onSuccess: () => {
            toast.success("If your email is registered, a reset code has been sent.");
        },

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Failed to send reset code"
            );
        }
    });
};
// Verify the reset code
export const useVerifyResetCode = () => {
    return useMutation({
        mutationFn: (payload: { email: string; code: string }) =>
            authService.verifyResetCode(payload),

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Invalid or expired code"
            );
        }
    });
};
// Reset Password
export const useResetPassword = () => {
    return useMutation({
        mutationFn: (payload: {
            token: string;
            newPassword: string;
        }) => authService.resetPassword(payload),

        onSuccess: () => {
            toast.success("Password reset successfully!");
        },

        onError: (error: AxiosError<ApiError>) => {
            toast.error(
                error?.response?.data?.message || "Password reset failed"
            );
        }
    });
};