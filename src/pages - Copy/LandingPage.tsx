import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  FileText,
  ListChecks,
  Target,
  Users,
  Layers,
  Download,
  Pencil,
  RefreshCw,
  Clock,
  ShieldCheck,
  MessageSquare,
  CheckCircle2,
  FileStack,
  Wand2,
  FolderKanban,
} from 'lucide-react';
import { LandingNavbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const benefits = [
  {
    icon: Clock,
    title: 'Save hours of writing',
    text: 'Skip the blank page. A structured brief is generated in seconds, not evenings.',
  },
  {
    icon: MessageSquare,
    title: 'Align everyone early',
    text: 'Clients, teammates and developers all read from the same clear document.',
  },
  {
    icon: ShieldCheck,
    title: 'Nothing invented',
    text: 'The AI never guesses. Anything you did not specify is marked as Not Provided.',
  },
  {
    icon: FolderKanban,
    title: 'Keep every project',
    text: 'All your briefs are saved, searchable and ready to revisit or update.',
  },
];

const features = [
  {
    icon: Sparkles,
    title: 'AI brief generation',
    text: 'Turn raw requirements into ten organized sections, from Problem Statement to Expected Outcomes.',
  },
  {
    icon: FileText,
    title: 'Document-style editor',
    text: 'Read and edit your brief in a clean document view that looks like a real deliverable.',
  },
  {
    icon: Download,
    title: 'Copy & PDF download',
    text: 'Copy the brief to your clipboard in one click or download it as a polished PDF.',
  },
  {
    icon: Pencil,
    title: 'Edit & regenerate',
    text: 'Refine your requirements and regenerate the brief, or edit any section by hand.',
  },
  {
    icon: ListChecks,
    title: 'Guided submission form',
    text: 'Eleven guided fields cover objectives, audience, features, stack and timeline.',
  },
  {
    icon: FolderKanban,
    title: 'Project management',
    text: 'Search, filter, open, edit and delete saved briefs from your personal library.',
  },
];

const steps = [
  {
    icon: FileStack,
    step: '1',
    title: 'Describe your idea',
    text: 'Fill in the requirement form: name, description, category, objectives, audience, features, stack and timeline.',
  },
  {
    icon: Wand2,
    step: '2',
    title: 'Generate the brief',
    text: 'The AI processes your requirements and writes a professional, structured project brief.',
  },
  {
    icon: RefreshCw,
    step: '3',
    title: 'Refine & save',
    text: 'Edit sections, regenerate, copy to clipboard or download the PDF — then save it to your library.',
  },
  {
    icon: Users,
    step: '4',
    title: 'Share with your team',
    text: 'Hand the finished brief to clients, teammates or developers so everyone starts aligned.',
  },
];

const briefSections = [
  { icon: Target, label: 'Project Overview' },
  { icon: FileText, label: 'Problem Statement' },
  { icon: ListChecks, label: 'Project Objectives' },
  { icon: Users, label: 'Target Audience' },
  { icon: Layers, label: 'Project Scope' },
  { icon: CheckCircle2, label: 'Functional Requirements' },
  { icon: ShieldCheck, label: 'Non-functional Requirements' },
  { icon: Sparkles, label: 'Main Features' },
  { icon: Layers, label: 'Suggested Technology Stack' },
  { icon: Target, label: 'Expected Outcomes' },
];

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-block rounded-full bg-skyblue-50 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-skyblue-700">
        {eyebrow}
      </span>
      <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-slate-600">{subtitle}</p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-skyblue-50 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-skyblue-100/60 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-skyblue-200 bg-white px-4 py-1.5 text-xs font-semibold text-skyblue-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              AI-powered project briefs
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
              Turn rough ideas into
              <span className="bg-gradient-to-r from-skyblue-600 to-navy-800 bg-clip-text text-transparent">
                {' '}professional project briefs
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
              BriefReady converts your raw project ideas and unstructured requirements into a
              clear, organized brief — so students, freelancers, developers, clients and teams
              know exactly what to build before writing a single line of code.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/signup" className="btn-primary w-full px-7 py-3 text-base sm:w-auto">
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary w-full px-7 py-3 text-base sm:w-auto">
                Log in
              </Link>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-400">
              No credit card needed · Free to use
            </p>
          </div>

          {/* Brief preview mock */}
          <div className="relative mx-auto mt-14 max-w-4xl">
            <div className="card overflow-hidden p-0 text-left shadow-card-hover">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-3">
                <span className="h-3 w-3 rounded-full bg-red-300" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-green-300" />
                <span className="ml-3 text-xs font-medium text-slate-400">
                  campus-event-platform-brief.pdf
                </span>
              </div>
              <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
                <div>
                  <p className="font-display text-lg font-bold text-navy-900">
                    Campus Event Platform
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-skyblue-700">
                    Web Application
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    A platform where student clubs publish events, manage registrations and
                    share highlights with the campus community.
                  </p>
                </div>
                <ul className="space-y-2.5">
                  {briefSections.slice(0, 6).map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-2.5 text-sm text-navy-800">
                      <Icon className="h-4 w-4 shrink-0 text-skyblue-600" />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project overview */}
      <section id="overview" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Project overview"
            title="One tool, from idea to approved brief"
            subtitle="BriefReady guides you through describing what you want to build, then produces the document every project needs before development begins."
          />
          <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
            <div className="order-2 space-y-5 lg:order-1">
              {[
                {
                  icon: FileStack,
                  title: 'Structured input',
                  text: 'A guided form captures the project name, description, category, objectives, target audience, features, requirements, tech stack and timeline.',
                },
                {
                  icon: Wand2,
                  title: 'Structured output',
                  text: 'The AI writes ten professional sections — always based strictly on what you provided, marking anything unspecified as Not Provided.',
                },
                {
                  icon: Users,
                  title: 'Made for every role',
                  text: 'Students scoping college projects, freelancers briefing clients, developers planning work and clients describing what they need.',
                },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-skyblue-50">
                    <Icon className="h-5 w-5 text-skyblue-600" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-navy-900">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="order-1 lg:order-2">
              <div className="card bg-gradient-to-br from-navy-900 to-navy-950 p-8 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-skyblue-300">
                  What you get
                </p>
                <p className="mt-3 font-display text-2xl font-bold leading-snug">
                  A brief with ten ready-to-review sections
                </p>
                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {briefSections.map(({ label }) => (
                    <span
                      key={label}
                      className="rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-navy-100"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="scroll-mt-20 bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Benefits"
            title="Why teams start with BriefReady"
            subtitle="A good brief prevents scope confusion, endless revisions and misaligned expectations."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="card group p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-skyblue-50 transition-colors group-hover:bg-skyblue-100">
                  <Icon className="h-5 w-5 text-skyblue-600" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Features"
            title="Everything you need to brief well"
            subtitle="From the first rough note to a downloadable PDF, BriefReady covers the whole brief-writing workflow."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="card group p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 transition-colors group-hover:bg-navy-800">
                  <Icon className="h-5 w-5 text-skyblue-400" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="How it works"
            title="Four steps to a finished brief"
            subtitle="The whole flow takes minutes — describe, generate, refine, share."
          />
          <div className="relative mt-14 grid gap-6 md:grid-cols-4">
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 top-11 hidden border-t-2 border-dashed border-skyblue-200 md:block"
            />
            {steps.map(({ icon: Icon, step, title, text }) => (
              <div key={step} className="relative text-center md:text-left">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-skyblue-200 bg-white p-5 shadow-sm md:mx-0">
                  <Icon className="h-6 w-6 text-skyblue-600" />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-skyblue-700">
                  Step {step}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-navy-900 to-navy-950 px-6 py-14 text-center shadow-card-hover sm:px-12">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Ready to write your first brief?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-navy-200">
              Create a free account, describe your idea and let BriefReady handle the structure.
            </p>
            <Link
              to="/signup"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-skyblue-500 px-7 py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-skyblue-400 hover:shadow-lg active:scale-[0.98]"
            >
              Create your account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
