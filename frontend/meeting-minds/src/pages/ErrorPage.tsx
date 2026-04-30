import { Link } from "react-router-dom"
import { AlertCircle, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ErrorPage() {
  return (
    <div className="auth-page relative min-h-screen overflow-hidden bg-white text-foreground dark:bg-background">
      <div className="landing-bg-shift" />
      <div className="landing-light-trail" />
      <div className="landing-hero-orb landing-hero-orb-a" />
      <div className="landing-hero-orb landing-hero-orb-b" />

      <main className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <div className="landing-card w-full p-8 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/12 text-amber-500">
            <AlertCircle className="size-6" />
          </div>
          <h1 className="mt-5 text-4xl font-semibold text-primary">404</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button className="w-full" asChild>
              <Link to="/">
                <Home className="size-4" />
                Back to home
              </Link>
            </Button>
            <Link to="/login" className="text-sm mm-link hover:underline">
              Go to sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
