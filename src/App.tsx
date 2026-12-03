/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight, Braces, CornerDownLeft, Github, Layers3, Linkedin, LockKeyhole, Mail, MapPin, Terminal } from "lucide-react";
import Portrait from "./Portrait";
import ProfileTerminal from "./ProfileTerminal";
import Travel from "./Travel";
import { email, experience, github, linkedin, projects, stack } from "./profile";

const sections = { dashboard: "Overview", work: "Experience", stack: "Stack", projects: "Projects", travel: "Travel", contact: "Contact", terminal: "Terminal" };
type Section = keyof typeof sections;

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function currentSection(): Section | "home" {
  const section = window.location.hash.slice(1);
  return Object.hasOwn(sections, section) ? section as Section : "home";
}

function Brand() {
  return <a className="brand" href="#top" aria-label="Matteo Di Pierro, home">
    <span className="monogram" aria-hidden="true">mdp</span><span className="domain">matteodipierro.dev</span>
  </a>;
}

function Experience() {
  return <section id="work" aria-labelledby="work-title" className="section">
    <div className="section-head"><h2 id="work-title">Experience</h2><Layers3 aria-hidden="true" /></div>
    {experience.map(job => <article key={job.title} className="career-row">
      <p className="date">{job.date}</p>
      <div className="position"><h3>{job.title}</h3><p>{job.role}</p></div>
      <div className="career-detail"><p>{job.detail}</p>
        {job.title === "Sysdig" && <dl className="metrics">
          <div><dt>Scan throughput</dt><dd>60–120<span> scans/s</span></dd></div>
          <div><dt>Scan load reduction</dt><dd>~80<span>%</span></dd></div>
        </dl>}
      </div>
    </article>)}
  </section>;
}

function Projects() {
  return <section className="section" id="projects" aria-labelledby="projects-title">
    <div className="section-head"><h2 id="projects-title">Projects</h2><Braces aria-hidden="true" /></div>
    <div className="project-list">{projects.map(project => <article className="project" key={project.name}>
      <div><h3>{project.name}</h3>
        <span className="project-status">{project.href ? "Stable" : <><LockKeyhole size={13} aria-hidden="true" />Private project</>}</span>
      </div>
      <div><p>{project.description}</p><p className="project-stack">{project.stack}</p></div>
      {project.href && <a className="text-link" href={project.href} target="_blank" rel="noopener noreferrer">Repository <ArrowUpRight size={16} aria-hidden="true" /></a>}
    </article>)}</div>
  </section>;
}

function Contact() {
  return <section id="contact" className="section" aria-labelledby="contact-title">
    <div className="section-head"><h2 id="contact-title">Get in touch</h2><Mail aria-hidden="true" /></div>
    <p className="contact-copy">I enjoy working with new technologies and tackling complex engineering challenges.</p>
    <div className="contact-links">
      <a href={email}><Mail aria-hidden="true" />Email Matteo</a>
      <a href={linkedin} target="_blank" rel="noopener noreferrer"><Linkedin aria-hidden="true" />LinkedIn <ArrowUpRight aria-hidden="true" /></a>
      <a href={github} target="_blank" rel="noopener noreferrer"><Github aria-hidden="true" />GitHub <ArrowUpRight aria-hidden="true" /></a>
    </div>
  </section>;
}

function Stack() {
  return <section className="stack-panel" aria-labelledby="stack-title" id="stack">
    <h2 id="stack-title">Core stack</h2>
    <ul>{stack.map(tech => <li key={tech}>{tech}</li>)}</ul>
  </section>;
}

export default function App() {
  const section = useSyncExternalStore(subscribe, currentSection);
  const home = section === "home";
  const main = useRef<HTMLElement>(null);
  const previous = useRef(section);
  useEffect(() => {
    if (previous.current !== section) {
      window.scrollTo(0, 0);
      if (section === "terminal") document.getElementById("command")?.focus({ preventScroll: true });
      else main.current?.focus({ preventScroll: true });
      previous.current = section;
    }
  }, [section]);
  return <div className={home ? "shell home" : "shell inside"} id="top">
    <a className="skip-link" href="#main" onClick={e => { e.preventDefault(); main.current?.focus(); }}>Skip to content</a>
    <header className="site-header"><div className="wrap header-inner"><Brand />
      <nav aria-label="Main navigation">
        <a href="#dashboard" aria-current={section === "dashboard" ? "page" : undefined}>Dashboard</a>
        <a href="#work" aria-current={section === "work" ? "page" : undefined}>Work</a>
        <a href="#travel" aria-current={section === "travel" ? "page" : undefined}>Travel</a>
        <a href="#contact" aria-current={section === "contact" ? "page" : undefined}>Contact</a>
      </nav>
      <a className="header-terminal" href="#terminal"><Terminal size={15} aria-hidden="true" /> Terminal</a>
    </div></header>
    <main id="main" className="wrap" tabIndex={-1} ref={main}>
      {home ? <section className="hero" aria-labelledby="name">
        <div className="intro">
          <h1 id="name">Matteo<br /><span className="surname">Di Pierro</span></h1>
          <p className="role">Senior Software Engineer</p>
          <p className="intro-copy">I build distributed systems. Currently on the <a href="#work">Control Plane team at Kong</a>.</p>
          <div className="hero-links">
            <a className="primary-link" href="#dashboard">Open dashboard <CornerDownLeft size={18} aria-hidden="true" /></a>
            <a className="text-link" href="#terminal">Open terminal <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <Portrait />
      </section> : <div className="dashboard">
        <div className="dashboard-heading">
          <a className="breadcrumb" href="#top">Return to home</a>
          <h1>Dashboard</h1>
        </div>
        <div className="workspace">
          <nav className="section-nav" aria-label="Dashboard sections">
            {Object.entries(sections).map(([id, name]) => <a href={"#" + id} key={id} aria-current={section === id ? "page" : undefined}>{name}</a>)}
          </nav>
          <div className="workspace-body">
            {section === "dashboard" && <div className="overview">
              <div><h2>Current work</h2><a href="#work" className="current-job">Kong <ArrowUpRight aria-hidden="true" /></a><p>Control Plane team · 2026 to present</p></div>
              <Stack />
            </div>}
            <ProfileTerminal visible={section === "terminal" || section === "dashboard"} />
            {section === "work" && <Experience />}
            {section === "stack" && <Stack />}
            {section === "projects" && <Projects />}
            {section === "travel" && <Travel />}
            {section === "contact" && <Contact />}
          </div>
        </div>
      </div>}
    </main>
    <footer><div className="wrap footer-inner"><span className="location"><MapPin aria-hidden="true" size={16} />Milan, Italy</span>
      <span className="footer-experience">7+ years in software engineering</span>
      <div className="footer-links"><a href={github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a><a href={email}>Email <ArrowUpRight size={14} aria-hidden="true" /></a></div>
    </div></footer>
  </div>;
}
