import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function TermsPage() {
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
          <h1 className="text-4xl font-bold tracking-tight">Terms of Service</h1>
          <p className="text-muted-foreground text-lg">
            Effective Date: April 16, 2026
          </p>
        </div>
        
        <section className="space-y-6 rounded-3xl border bg-card/70 p-8 shadow-sm text-sm leading-relaxed text-foreground/80">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">1. Acceptance of Terms</h2>
            <p>By accessing or using the Meeting Minds platform, you agree to be bound by these Terms of Service. If you do not agree to these terms, do not use the application.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">2. User Responsibilities</h2>
            <p>Users are responsible for the accuracy of submitted meeting content and for using the platform in compliance with internal company policy. You must not upload any malicious code or interfere with the security of the platform.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">3. Administrative Controls</h2>
            <p>Administrative users control workspace access, employee activation, and task assignment. Collaboration data, deadlines, and analytics are retained to support operational reporting. The organization owner is responsible for the actions of their invited employees.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">4. AI Features & Accuracy</h2>
            <p>AI-generated task suggestions should be reviewed before approval. Meeting Minds provides review tools, but final operational decisions remain with your team. We do not guarantee 100% accuracy of AI extraction.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">5. Data Deletion & Termination</h2>
            <p>You may request account deletion at any time. We reserve the right to suspend or terminate your access to the service if you violate these terms or engage in disruptive behavior.</p>
          </div>
        </section>
      </div>
    </main>
  )
}
