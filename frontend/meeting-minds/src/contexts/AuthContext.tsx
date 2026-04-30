import React, { createContext, useState, useEffect, useContext } from "react"
import { authService } from "@/api/services/auth.service"
import type { User } from "@/api/services/auth.service"

interface AuthContextType {
    user: User | null
    isLoading: boolean
    login: (token: string, user: User) => void
    logout: () => void
    updateUser: (updatedFields: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const storedUser = localStorage.getItem("user")
        const token = localStorage.getItem("token")
        
        if (storedUser && token) {
            try {
                setUser(JSON.parse(storedUser))
            } catch (error) {
                console.error("Failed to parse stored user", error)
                authService.logout()
            }
        }
        setIsLoading(false)
    }, [])

    const login = (token: string, newUser: User) => {
        localStorage.setItem("token", token)
        localStorage.setItem("user", JSON.stringify(newUser))
        setUser(newUser)
    }

    const logout = () => {
        authService.logout()
        setUser(null)
    }

    const updateUser = (updatedFields: Partial<User>) => {
        if (!user) return
        const updatedUser = { ...user, ...updatedFields }
        localStorage.setItem("user", JSON.stringify(updatedUser))
        setUser(updatedUser)
    }

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuthContext = () => {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuthContext must be used within an AuthProvider")
    }
    return context
}

