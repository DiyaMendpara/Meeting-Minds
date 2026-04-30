import { Suspense, lazy } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "@/contexts/AuthContext"
import ProtectedRoute from "@/components/auth/ProtectedRoute"
import AuthLayout from "@/components/layout/AuthLayout"
import AdminLayout from "@/components/layout/AdminLayout"
import EmployeeLayout from "@/components/layout/EmployeeLayout"

const Landing = lazy(() => import("@/pages/Landing"))
const Services = lazy(() => import("@/pages/Services"))
const TermsPage = lazy(() => import("@/pages/TermsPage"))
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"))
const Login = lazy(() => import("@/pages/auth/Login"))
const Signup = lazy(() => import("@/pages/auth/Signup"))
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword"))
const ResetPassword = lazy(() => import("@/pages/auth/ResetPassword"))
const AcceptInvite = lazy(() => import("@/pages/auth/AcceptInvite"))
const ErrorPage = lazy(() => import("@/pages/ErrorPage"))

const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"))
const Organization = lazy(() => import("@/pages/admin/Organization"))
const Employees = lazy(() => import("@/pages/admin/Employees"))
const AddEmployee = lazy(() => import("@/pages/admin/AddEmployee"))
const Tasks = lazy(() => import("@/pages/admin/Tasks"))
const CreateMeeting = lazy(() => import("@/pages/admin/CreateMeeting"))
const AITaskReview = lazy(() => import("@/pages/admin/AITaskReview"))
const MeetingHistory = lazy(() => import("@/pages/admin/MeetingHistory"))
const MeetingDetails = lazy(() => import("@/pages/admin/MeetingDetails"))
const AdminAnalytics = lazy(() => import("@/pages/admin/Analytics"))
const AdminCalendar = lazy(() => import("@/pages/admin/Calendar"))
const AdminCalendarDay = lazy(() => import("@/pages/admin/CalendarDay"))
const EmailLogs = lazy(() => import("@/pages/admin/EmailLogs"))
const AdminProfile = lazy(() => import("@/pages/admin/Profile"))
const AdminChangePassword = lazy(() => import("@/pages/admin/ChangePassword"))
const AdminSettings = lazy(() => import("@/pages/admin/Settings"))

const EmployeeDashboard = lazy(() => import("@/pages/employee/Dashboard"))
const MyTasks = lazy(() => import("@/pages/employee/MyTasks"))
const TaskDetails = lazy(() => import("@/pages/employee/TaskDetails"))
const MeetingsHistory = lazy(() => import("@/pages/employee/MeetingsHistory"))
const EmployeeMeetingDetails = lazy(() => import("@/pages/employee/MeetingDetails"))
const Notifications = lazy(() => import("@/pages/employee/Notifications"))
const EmployeeEmailLogs = lazy(() => import("@/pages/employee/EmailLogs"))
const EmployeeProfile = lazy(() => import("@/pages/employee/Profile"))
const EmployeeChangePassword = lazy(() => import("@/pages/employee/ChangePassword"))
const EmployeeAnalytics = lazy(() => import("@/pages/employee/Analytics"))
const EmployeeCalendar = lazy(() => import("@/pages/employee/Calendar"))
const EmployeeCalendarDay = lazy(() => import("@/pages/employee/CalendarDay"))
const EmployeeSettings = lazy(() => import("@/pages/employee/Settings"))

export default function AppRoutes() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-screen bg-background" />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/services" element={<Services />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/accept-invite" element={<AcceptInvite />} />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="organization" element={<Organization />} />
              <Route path="employees" element={<Employees />} />
              <Route path="employees/add" element={<AddEmployee />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="meetings/create" element={<CreateMeeting />} />
              <Route path="ai-task-review" element={<AITaskReview />} />
              <Route path="meetings/history" element={<MeetingHistory />} />
              <Route path="meetings/:id" element={<MeetingDetails />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="calendar" element={<AdminCalendar />} />
              <Route path="calendar/:date" element={<AdminCalendarDay />} />
              <Route path="email-logs" element={<EmailLogs />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="change-password" element={<AdminChangePassword />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route
              path="/employee"
              element={
                <ProtectedRoute requiredRole="employee">
                  <EmployeeLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<EmployeeDashboard />} />
              <Route path="tasks" element={<MyTasks />} />
              <Route path="tasks/:id" element={<TaskDetails />} />
              <Route path="meetings/history" element={<MeetingsHistory />} />
              <Route path="meetings/:id" element={<EmployeeMeetingDetails />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="email-logs" element={<EmployeeEmailLogs />} />
              <Route path="profile" element={<EmployeeProfile />} />
              <Route path="change-password" element={<EmployeeChangePassword />} />
              <Route path="analytics" element={<EmployeeAnalytics />} />
              <Route path="calendar" element={<EmployeeCalendar />} />
              <Route path="calendar/:date" element={<EmployeeCalendarDay />} />
              <Route path="settings" element={<EmployeeSettings />} />
            </Route>

            <Route path="/404" element={<ErrorPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
