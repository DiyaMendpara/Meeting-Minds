import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"

export interface ProtectedRouteProps {
    children: React.ReactNode
    requiredRole?: "admin" | "employee"
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
    const { user, isLoading } = useAuth()
    const location = useLocation()

    if (isLoading) {
        return null
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    if (requiredRole && user.role !== requiredRole) {
        return <Navigate to={user.role === "admin" ? "/admin" : "/employee"} replace />
    }

    return <>{children}</>
}
