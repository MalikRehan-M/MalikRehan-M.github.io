'use client'

import { useState, type ReactNode } from 'react'
import { ArrowUpRight, Check, ChevronDown, Code2, GraduationCap, Moon, Sun } from 'lucide-react'
import { AngularTable } from './parts/angular-table'
import { CommandMenu } from './parts/command-menu'
import { Count } from './parts/count'
import { GymosMap } from './parts/gymos-map'
import { toggleTheme } from './parts/settings'
import { TileGrid } from './parts/tile-grid'
import { TypeTitle } from './parts/type-title'

const EMAIL = 'malikrehan.meeranaik@gmail.com'
const LINKEDIN = 'https://www.linkedin.com/in/malikrehan-meeranaik/'
const GITHUB = 'https://github.com/MalikRehan-M'
const RESUME = '/MALIKREHAN_MEERANAIK.pdf'
const TABLE_SOURCE = `${GITHUB}/MalikRehan-M.github.io/tree/main/angular-table`

const navItems = [
  ['Experience', '#experience'],
  ['Project', '#work'],
  ['Live demo', '#demo'],
  ['Stack', '#stack'],
  ['Contact', '#contact'],
]

const menuSections = [...navItems.slice(0, 4), ['Certifications and education', '#credentials'], navItems[4]]
const menuLinks = [
  ['Open résumé', RESUME, 'cv download pdf'],
  ['LinkedIn', LINKEDIN, 'profile social'],
  ['GitHub', GITHUB, 'code repositories'],
]

const metrics = [
  ['3.5+', 'Years of experience'],
  ['8', 'Applications moved from Angular 17 to 21'],
  ['320', 'Jira issues completed across 23 repositories'],
  ['7', 'Languages supported across the front ends'],
]

const jobs = [
  {
    role: 'Senior Software Engineer',
    company: 'BrainerHub Solutions · Remote',
    dates: 'May 2026 — now',
    product: 'EHS and ESG compliance platform, multi-tenant SaaS',
    points: [
      'Deliver features end to end across Angular micro front ends and Node.js microservices.',
      'Planned and delivered the upgrade from Angular 17 to 21 across 8 applications as one release.',
      'Rebuilt the payments service as multi-tenant subscription billing on Stripe.',
      'Raised automated tests in the billing service from 62 to 145.',
    ],
    tags: ['Angular', 'TypeScript', 'Node.js', 'NATS', 'MongoDB', 'Neo4j', 'Stripe'],
  },
  {
    role: 'Software Engineer, Full Stack',
    company: 'BrainerHub Solutions · Ahmedabad',
    dates: 'Oct 2023 — Apr 2026',
    product: 'EHS and ESG compliance platform, and a hotel management platform',
    points: [
      'Built core components of the shared Angular design-system library used by 8 micro front ends.',
      'Implemented single sign-on with AWS Cognito, with automatic token refresh and synchronised logout across tabs.',
      'Added support for 7 languages across every front-end application.',
      'Built restaurant, transportation, spa and guest registration features for the hotel platform.',
      'Contributed to field service, energy monitoring, insurance and expense web apps in React and Angular.',
    ],
    tags: ['Angular', 'React', 'ASP.NET Web API', 'C#', 'Node.js', 'AWS Cognito'],
  },
  {
    role: 'Freelance Web Developer',
    company: 'Karnataka, India',
    dates: 'May 2023 — Oct 2023',
    product: 'School management system',
    points: [
      'Built the system in React, Node.js and MongoDB, and worked directly with the client from start to deployment.',
    ],
    tags: ['React', 'Node.js', 'MongoDB'],
  },
]

// Personal work only. Nothing here comes from an employer's product.
const projects = [
  {
    badge: 'In progress',
    title: 'GymOS',
    text: 'A platform for independent gyms to run memberships, billing and attendance in one place. It is my own app: I am building it and hosting it myself, and moving it to AWS next.',
    listTitle: 'Where it stands',
    list: [
      'Runs today on Vercel, Railway and Supabase.',
      'Upstash for Redis and Cloudflare R2 for file storage.',
      'Next: AWS, with Docker and Terraform.',
    ],
    tags: ['Vercel', 'Railway', 'Supabase', 'Upstash', 'Cloudflare R2'],
  },
]

const stack = [
  ['FRONTEND.UI', 'Angular (17 to 21) · Nx · TypeScript · React · Next.js · Redux · MobX · PrimeNG · Material UI · Tailwind CSS'],
  ['BACKEND.API', 'Node.js · Express · ASP.NET Web API · C# · NATS JetStream · Socket.IO · Stripe'],
  ['DATA.STORE', 'MongoDB · Neo4j · MySQL · SQL Server'],
  ['CLOUD.TESTING', 'AWS (Cognito, S3, Lambda, SQS) · Playwright · Vitest · GitLab · GitHub'],
  ['AI.WORKFLOW', 'AI-assisted development with Claude Code'],
]

const credentials = [
  { icon: <Check />, title: 'Full Stack Web Development', text: 'Masai School · 2023 · 2,160 hours' },
  { icon: <Check />, title: 'Software Development, Grade A', text: 'NSDC / Skill India · 2025' },
  { icon: <GraduationCap />, title: 'MCA, Machine Learning and AI', text: 'Amity University Online · 2025 to 2027', status: 'PURSUING' },
  { icon: <GraduationCap />, title: 'BCA', text: 'Amity University Online · 2024' },
  { icon: <Code2 />, title: 'AWS Solutions Architect Associate', text: 'Amazon Web Services', status: 'PREPARING' },
]

function SectionLabel({ children, light }: { children: ReactNode; light?: boolean }) {
  return <p className={light ? 'eyebrow eyebrow-light' : 'eyebrow'}>{children}</p>
}

function Job({ job, right, startOpen }: { job: (typeof jobs)[number]; right: boolean; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen)
  return (
    <div className={right ? 'job job-right' : 'job'}>
      <button className="job-toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="job-dot" />
        <div>
          <p className="eyebrow">{job.dates}</p>
          <h3>{job.role}</h3>
          <p className="company">{job.company}</p>
        </div>
        <ChevronDown className={open ? 'chevron chevron-open' : 'chevron'} />
      </button>
      <div className={open ? 'job-fold job-fold-open' : 'job-fold'} inert={!open}>
        <div>
          <div className="job-detail">
            <p className="job-product">{job.product}</p>
            <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
            <div className="tags">{job.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <div className="site-shell" id="top">
      <header className="nav-wrap">
        <nav className="nav container" aria-label="Main">
          <a className="wordmark" href="#top" aria-label="MM. Malikrehan Meeranaik, back to top">MM<span>.</span></a>
          <div className="nav-links">
            {navItems.map(([label, href]) => <a href={href} key={href}>{label}</a>)}
          </div>
          <div className="nav-actions">
            <CommandMenu sections={menuSections} links={menuLinks} email={EMAIL} />
            <button className="icon-button" type="button" aria-label="Switch between dark and light" onClick={(e) => toggleTheme(e.currentTarget)}>
              <Moon className="when-light" /><Sun className="when-dark" />
            </button>
            <a className="nav-cta" href="#contact">Get in touch <ArrowUpRight /></a>
          </div>
        </nav>
      </header>

      <main>
        <section className="dark hero">
          <TileGrid />
          <div className="container hero-inner">
            <SectionLabel>Senior Software Engineer / Bangalore, India</SectionLabel>
            <TypeTitle />
            <p className="hero-copy">
              I build enterprise products end to end: Angular micro front ends, event-driven Node.js services,
              subscription billing and single sign-on.
            </p>
            <div className="hero-actions">
              <a className="button button-copper" href="#experience">View work <ArrowUpRight /></a>
              <a className="button button-outline" href={RESUME} target="_blank" rel="noopener">Résumé <ArrowUpRight /></a>
            </div>
          </div>
        </section>

        <section className="dark metrics" aria-label="Key numbers">
          <div className="container metric-grid">
            {metrics.map(([num, label]) => (
              <div className="metric" key={label}><Count value={num} /><span>{label}</span></div>
            ))}
          </div>
        </section>

        <section className="dark experience" id="experience">
          <div className="container">
            <div className="section-head"><SectionLabel>System log</SectionLabel><h2>Experience</h2></div>
            <div className="timeline">
              {jobs.map((job, i) => <Job job={job} right={i % 2 === 1} startOpen={i < 2} key={job.role} />)}
            </div>
          </div>
        </section>

        <section className="paper work" id="work">
          <div className="container">
            <div className="section-head">
              <SectionLabel light>Personal project</SectionLabel>
              <h2>What I&apos;m building</h2>
            </div>
            <div className="case-list">
              {projects.map((project) => (
                <article className="case" key={project.title}>
                  <div className="case-visual"><GymosMap /></div>
                  <div className="case-content">
                    <span className="outcome">{project.badge}</span>
                    <h3>{project.title}</h3>
                    <p className="case-problem">{project.text}</p>
                    <div className="decisions">
                      <h4>{project.listTitle}</h4>
                      {project.list.map((line, j) => <p key={line}><b>0{j + 1}</b>{line}</p>)}
                    </div>
                    <div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="dark demo" id="demo">
          <div className="container">
            <div className="section-head">
              <SectionLabel>Live demo</SectionLabel>
              <h2>Angular, running inside this page</h2>
              <p>
                This site is built with React. The table below is a separate Angular app, loaded into it as a micro front end.
                Click a heading to sort, drag it to move the column, pull its edge to resize, or search 10,000 sample rows.
              </p>
              <a className="source" href={TABLE_SOURCE} target="_blank" rel="noopener">Read the source <ArrowUpRight /></a>
            </div>
            <AngularTable />
          </div>
        </section>

        <section className="dark stack" id="stack">
          <div className="container">
            <div className="section-head"><SectionLabel>Tools are a means</SectionLabel><h2>Stack, by function</h2></div>
            <div className="stack-grid">
              {stack.map(([title, text]) => <div className="stack-card" key={title}><h3>{title}</h3><p>{text}</p></div>)}
            </div>
          </div>
        </section>

        <section className="dark certifications" id="credentials">
          <div className="container">
            <div className="section-head"><SectionLabel>Proof of practice</SectionLabel><h2>Certifications &amp; education</h2></div>
            <div className="cert-grid">
              {credentials.map((item) => (
                <div className="cert" key={item.title}>
                  {item.icon}
                  <div><h3>{item.title}</h3><p>{item.text}</p></div>
                  {item.status && <span className="status">{item.status}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="dark contact" id="contact">
          <div className="container contact-grid">
            <div>
              <SectionLabel>Contact</SectionLabel>
              <h2>Let&apos;s make the<br /><span>system better.</span></h2>
              <a className="email" href={`mailto:${EMAIL}`}>{EMAIL} <ArrowUpRight /></a>
              <div className="socials">
                <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn <ArrowUpRight /></a>
                <a href={GITHUB} target="_blank" rel="noopener">GitHub <ArrowUpRight /></a>
                <a href={RESUME} target="_blank" rel="noopener">Résumé <ArrowUpRight /></a>
              </div>
            </div>
            <div className="facts">
              <p><span>LOCATION</span>Bangalore, India</p>
              <p><span>TIMEZONE</span>IST (UTC +05:30)</p>
              <p><span>FOCUS</span>Angular, Node.js, AWS</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="dark footer">
        <div className="container">
          <span>© 2026 Malikrehan Meeranaik</span>
          <span>Evidence over adjectives.</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  )
}
