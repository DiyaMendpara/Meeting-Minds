import { useAuthContext } from "@/contexts/AuthContext"

export const useAuth = () => {
    const context = useAuthContext()

    return {
        user: context.user,
        isLoading: context.isLoading,
        login: context.login,
        logout: context.logout,
        isAuthenticated: !!context.user,
        isAdmin: context.user?.role === "admin",
        isEmployee: context.user?.role === "employee",
    }
}
