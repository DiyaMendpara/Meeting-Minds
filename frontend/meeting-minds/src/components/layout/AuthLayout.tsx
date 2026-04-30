import { Outlet } from "react-router-dom"
import Navbar from "@/components/layout/Navbar"
import { PageTransition } from "@/components/common/PageTransition"

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-black">
      <PageTransition>
        <Outlet />
      </PageTransition>
    </div>
  )
}
