import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowLeft, CheckCircle2 } from "lucide-react"

const detailedServices = [
  {
    title: "Meeting Notes Capture",
    description: "Capture structured notes from any meeting and keep them searchable by topic.",
    features: [
      "Rich text editor for manual entry",
      "Upload existing meeting minutes",
      "Automatic linking to calendar events",
      "Full searchability across organizational history"
    ]
  },
  {
    title: "AI Task Extraction",
    description: "Extract action items automatically with priority suggestions and due dates.",
    features: [
      "Natural language understanding",
      "Context-aware assignment suggestions",
      "Automated priority ranking",
      "Extraction of implicit deadlines"
    ]
  },
  {
    title: "Ownership Clarity",
    description: "Assign owners instantly so every outcome has clear accountability.",
    features: [
      "Single-click assignee selection",
      "Notification workflows for new tasks",
      "Profile integration",
      "Clear line of responsibility"
    ]
  },
  {
    title: "Deadline Tracking",
    description: "Track due dates in one timeline and surface blockers before they escalate.",
    features: [
      "Visual timeline view",
      "Calendar integration",
      "Color-coded urgency indicators",
      "Snooze and reschedule options"
    ]
  },
  {
    title: "Smart Reminders",
    description: "Automated nudges ensure teams close tasks before deadlines are missed.",
    features: [
      "Email and in-app notifications",
      "Customizable reminder intervals",
      "Digest summaries of upcoming work",
      "Gentle nudge mechanism for late items"
    ]
  },
  {
    title: "Secure Workflow",
    description: "Role-based access keeps updates transparent, secure, and audit-ready.",
    features: [
      "Employee vs. Admin permissions",
      "Organization-level data segmentation",
      "Detailed audit logs",
      "SSO and encrypted storage"
    ]
  }
]

export default function Services() {
  return (
    <main className="min-h-screen bg-background pb-20">
      <div className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md px-6 py-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" className="hover:bg-primary/5 -ml-2" asChild>
            <Link to="/">
              <ArrowLeft className="mr-2 size-4" />
              Back to Home
            </Link>
          </Button>
          
          <Button className="rounded-lg transition-all duration-200 hover:brightness-110 hover:shadow-md hover:scale-[1.02] active:scale-100" asChild>
            <Link to="/signup">
              Join Now
            </Link>
          </Button>
        </div>
      </div>

      <div className="px-6 pt-16">
        <div className="mb-16">
          <p className="text-sm font-semibold tracking-[0.2em] text-primary uppercase">Platform Features</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Meeting Minds Services</h1>
          <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
            Everything your organization needs to turn scattered conversations into tracked, transparent, and accountable execution.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {detailedServices.map((service, index) => (
            <div key={index} className="rounded-2xl border border-border/80 bg-card/60 p-8 shadow-sm transition-all duration-300 hover:bg-card hover:shadow-xl hover:-translate-y-1 hover:border-primary/30">
              <h3 className="text-xl font-semibold mb-3">{service.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                {service.description}
              </p>
              
              <ul className="space-y-3">
                {service.features.map((feature, fIndex) => (
                  <li key={fIndex} className="flex items-start gap-2 text-sm text-foreground/80">
                    <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
