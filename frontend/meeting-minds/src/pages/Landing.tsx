import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import Navbar from "@/components/layout/Navbar"
import { motion } from "framer-motion"
import {
  ArrowRight,
  BellRing,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Mail,
  Shield,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react"

const serviceCards = [
  {
    icon: FileText,
    title: "Meeting Notes Capture",
    description: "Capture structured notes from any meeting and keep them searchable by topic.",
  },
  {
    icon: Sparkles,
    title: "AI Task Extraction",
    description: "Extract action items automatically with priority suggestions and due dates.",
  },
  {
    icon: UserCheck,
    title: "Ownership Clarity",
    description: "Assign owners instantly so every outcome has clear accountability.",
  },
  {
    icon: Calendar,
    title: "Deadline Tracking",
    description: "Track due dates in one timeline and surface blockers before they escalate.",
  },
  {
    icon: BellRing,
    title: "Smart Reminders",
    description: "Automated nudges ensure teams close tasks before deadlines are missed.",
  },
  {
    icon: Shield,
    title: "Secure Workflow",
    description: "Role-based access keeps updates transparent, secure, and audit-ready.",
  },
]

const trustPoints = [
  {
    icon: Users,
    title: "Team Visibility",
    copy: "See who owns what and where delivery stands at any moment.",
  },
  {
    icon: ClipboardCheck,
    title: "Execution Discipline",
    copy: "Turn each meeting into measurable next steps, not open loops.",
  },
  {
    icon: Mail,
    title: "Follow-Up Automation",
    copy: "Send updates and reminders without manual chasing.",
  },
  {
    icon: CheckCircle2,
    title: "Reliable Outcomes",
    copy: "Improve completion rates with a consistent operating rhythm.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Insights",
    copy: "Get smart recommendations and insights from meeting discussions.",
  },
  {
    icon: Calendar,
    title: "Centralized Timeline",
    copy: "View all tasks, deadlines, and progress in one unified timeline.",
  },
]

export default function Landing() {
  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as any } }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  }

  const typewriterContainer = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
      },
    },
  }

  const typewriterLetter = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.1 } },
  }

  const heroHeading = "Turn conversations into Trackable Actions"

  return (
    <div className="relative min-h-screen bg-white dark:bg-background text-foreground">
      <Navbar showLogo={true} showAuthButtons={true} />

      <main className="relative z-10 pt-20">
        <section className="border-b border-border/70 bg-white/50 backdrop-blur-xs dark:bg-background/80">
          <motion.div
            initial="hidden" animate="visible" variants={staggerContainer}
            className="grid items-center gap-12 px-6 pb-10 md:grid-cols-2"
          >
            <motion.div variants={fadeUp}>
              <motion.h1
                className="mt-4 text-2xl font-bold leading-tight md:text-5xl"
                variants={typewriterContainer}
                initial="hidden"
                animate="visible"
              >
                {heroHeading.split("").map((char, index) => (
                  <motion.span key={index} variants={typewriterLetter}>
                    {char}
                  </motion.span>
                ))}
              </motion.h1>
              <p className="mt-5 text-sm leading-7 text-muted-foreground md:text-base">
                Meeting Minds transforms discussions into accountable action plans so teams move from conversation to execution with confidence.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  className="rounded-lg transition-all duration-200 hover:brightness-110 hover:shadow-md hover:scale-[1.02] active:scale-100"
                  asChild
                >
                  <Link to="/signup">
                    Join Now
                    <ArrowRight className="size-4 ml-1" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg dark:!text-white transition-all duration-200 hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-md hover:scale-[1.02] active:scale-100"
                  asChild
                >
                  <Link to="/login">Sign in</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="rounded-xl border border-border bg-card/60 backdrop-blur-md p-4 pb-6 shadow-2xl">
              <img
                src="/images/hero1.png"
                alt="Meeting Minds productivity visual"
                className="h-auto w-full rounded-lg"
              />
            </motion.div>
          </motion.div>
        </section>

        <section id="services" className="border-b border-border/70 py-16">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer}
            className="px-6"
          >
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <motion.div variants={fadeUp}>
                <p className="text-xs font-semibold tracking-[0.2em] text-primary">SERVICES</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight">Services We Offer</h2>
                <p className="mt-3 text-sm text-muted-foreground">
                  Built for teams that need reliable delivery, clear ownership, and complete meeting accountability.
                </p>
              </motion.div>
              <motion.div variants={fadeUp}>
                <Button className="rounded-lg hover:bg-primary/90 hover:shadow-lg hover:scale-[1.02]" asChild>
                  <Link to="/services">
                    See all services
                    <ArrowRight className="size-4 ml-1" />
                  </Link>
                </Button>
              </motion.div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {serviceCards.map((card) => (
                <motion.article
                  variants={fadeUp}
                  key={card.title}
                  className="rounded-xl border border-border bg-card/60 backdrop-blur-sm p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/40"
                >
                  <div className="mb-4 w-fit rounded-xl bg-primary/10 p-3 text-primary shadow-[0_0_16px_hsl(var(--primary)/0.2)]">
                    <card.icon className="size-5" />
                  </div>
                  <h3 className="text-base font-semibold">{card.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.description}</p>
                </motion.article>
              ))}
            </div>
          </motion.div>
        </section>

        <section id="comparison" className="border-b border-border/70 bg-white py-16 dark:bg-background">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer}
            className="px-6"
          >
            <motion.h2 variants={fadeUp} className="text-center text-3xl font-semibold tracking-tight">From Chaos to Clarity</motion.h2>
            <motion.p variants={fadeUp} className="mt-3 text-center text-sm text-muted-foreground">
              Compare the operational difference between unmanaged meeting follow-up and a focused execution system.
            </motion.p>

            <motion.div variants={staggerContainer} className="mt-10 grid gap-6 md:grid-cols-2">
              <motion.div variants={fadeUp} className="rounded-xl border border-border bg-card p-7 transition-all duration-300 hover:shadow-lg">
                <h3 className="text-xl font-semibold text-rose-500">Without a System</h3>
                <ul className="mt-5 space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">•<span className="text-rose-500"></span> Tasks get forgotten</li>
                  <li className="flex items-start gap-2">•<span className="text-rose-500"></span> No clear ownership</li>
                  <li className="flex items-start gap-2">•<span className="text-rose-500"></span> Deadlines missed</li>
                  <li className="flex items-start gap-2">•<span className="text-rose-500"></span> No meeting accountability</li>
                </ul>
              </motion.div>

              <motion.div variants={fadeUp} className="rounded-xl border border-border bg-card p-7 transition-all duration-300 hover:shadow-lg hover:border-primary/40">
                <h3 className="text-xl font-semibold text-primary">With Meeting Minds</h3>
                <ul className="mt-5 space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">•<span className="text-primary"></span> AI extracts action items</li>
                  <li className="flex items-start gap-2">•<span className="text-primary"></span> Clear task ownership</li>
                  <li className="flex items-start gap-2">•<span className="text-primary"></span> Deadline tracking</li>
                  <li className="flex items-start gap-2">•<span className="text-primary"></span> Automatic reminders</li>
                </ul>
              </motion.div>
            </motion.div>
          </motion.div>
        </section>

        <section id="about" className="relative py-20 overflow-hidden">
          <div 
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/images/hero2.png')" }}
          />
          <div className="absolute inset-0 z-10 bg-white/70 dark:bg-black/80" />

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="relative z-20 px-6"
          >
            {/* 🔹 Heading Section (LEFT ALIGNED like services) */}
            <motion.div variants={fadeUp}>
              <p className="text-xs font-semibold tracking-[0.2em] text-primary">
                ABOUT US
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
                Trusted by teams that value ownership and execution.
              </h2>

              <p className="mt-4 text-sm md:text-base leading-7 text-muted-foreground">
                Meeting Minds gives leaders operational visibility while giving contributors clear next steps after every meeting.
              </p>
            </motion.div>

            {/* 🔥 PERFECT GRID (3x2) */}
            <motion.div
              variants={staggerContainer}
              className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {trustPoints.map((point) => (
                <motion.div
                  variants={fadeUp}
                  key={point.title}
                  className="rounded-xl border border-border bg-white/70 dark:bg-card/50 backdrop-blur-2xl p-5 transition-all duration-300 hover:scale-[1.05] hover:shadow-xl hover:shadow-primary/10"
                >
                  <div className="mb-3 w-fit rounded-xl bg-primary/10 p-3 text-primary">
                    <point.icon className="size-5" />
                  </div>

                  <h3 className="text-base font-semibold">{point.title}</h3>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {point.copy}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>
      </main>

      <motion.footer
        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
        id="footer" className="relative z-10 border-t border-border bg-white py-12 dark:bg-background"
      >
        <div className="grid grid-cols-1 gap-10 px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <h3 className="text-lg font-bold">Meeting Minds</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Operational execution platform that turns meeting outcomes into assigned tasks, tracked deadlines, and accountable delivery.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-wide text-primary">Quick Links</h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><Link to="/login" className="inline-flex transition-all duration-200 hover:translate-x-0.5 hover:text-primary">Sign in</Link></li>
              <li><Link to="/signup" className="inline-flex transition-all duration-200 hover:translate-x-0.5 hover:text-primary">Create account</Link></li>
              <li><a href="#services" className="inline-flex transition-all duration-200 hover:translate-x-0.5 hover:text-primary">Services</a></li>
              <li><a href="#about" className="inline-flex transition-all duration-200 hover:translate-x-0.5 hover:text-primary">About Us</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-wide text-primary">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><a href="mailto:support@meetingminds.com" className="inline-flex transition-all duration-200 hover:translate-x-0.5 hover:text-primary">support@meetingminds.com</a></li>
              <li><Link to="/terms" className="inline-flex transition-all duration-200 hover:translate-x-0.5 hover:text-primary">Terms of Service</Link></li>
              <li><Link to="/privacy" className="inline-flex transition-all duration-200 hover:translate-x-0.5 hover:text-primary">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border px-6 pt-6 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Meeting Minds. All rights reserved.
        </div>
      </motion.footer>
    </div>
  )
}
