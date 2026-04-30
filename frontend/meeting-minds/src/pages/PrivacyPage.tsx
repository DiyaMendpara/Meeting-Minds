import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background pb-20">
      <div className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md px-6 py-4">
        <div className="flex items-center">
          <Button className="rounded-lg hover:bg-primary/90 hover:shadow-lg hover:scale-[1.02]" asChild>
            <Link to="/">
              <ArrowLeft className="mr-2 size-4" />
              Go Back
            </Link>
          </Button>
        </div>
      </div>

      <div className="space-y-8 px-6 pt-16">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Legal Info</p>
          <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-muted-foreground text-lg">
            Effective Date: April 16, 2026
          </p>
        </div>
        
        <section className="space-y-6 rounded-3xl border bg-card/70 p-8 shadow-sm text-sm leading-relaxed text-foreground/80">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">1. Information We Collect</h2>
            <p>Meeting Minds stores user account data (such as names and email addresses), structured meeting content, assigned tasks, and activity metadata needed to operate the workspace.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">2. How We Use Your Information</h2>
            <p>Meeting submissions may include raw text, uploaded files, extracted task suggestions, and approval decisions. This data is exclusively used to deliver task tracking and accountability features to your organization.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">3. Data Sharing & Third Parties</h2>
            <p>We do not sell your personal data. We use third-party sub-processors (such as Google for reCAPTCHA and authentication) merely to facilitate platform services. In these cases, their privacy policies will also apply.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">4. Performance Tracking & Analytics</h2>
            <p>User presence, task score changes, and notification logs are stored internally to support collaboration and annual performance review workflows entirely within the scope of your organization.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">5. Security Measures</h2>
            <p>We implement standard security measures, including bcrypt password hashing, encrypted transit, and granular role-based access control, to protect your data against unauthorized access.</p>
          </div>
        </section>
      </div>
    </main>
  )
}
