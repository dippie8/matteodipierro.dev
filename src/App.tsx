/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { ArrowDown, ArrowUp, ArrowUpRight, Braces, ChevronRight, Github, Layers3, Linkedin, LockKeyhole, Mail, MapPin } from "lucide-react";
import Portrait from "./Portrait";
import Travel from "./Travel";

const email = "mailto:matteo.dipierro@proton.me";
const github = "https://github.com/dippie8";
const linkedin = "https://linkedin.com/in/matteo-di-pierro/";

const projects = [
  {
    name: "Table football tournaments",
    description: "A mobile app for managing table football tournaments and tracking match statistics.",
    stack: "Flutter, Go, GraphQL, MongoDB, CircleCI",
    href: "https://github.com/dippie8/fubalapp-graphql",
  },
  {
    name: "Online condo meeting",
    description: "Video conferencing and voting for condominium meetings in a serverless web app.",
    stack: "VueJS, Zoom SDK, MongoDB, AWS Lambda, API Gateway",
  },
  {
    name: "Botbuster",
    description: "A web app that uses AI to detect Twitter bots and identify their intent, including spam, NSFW content and fake news.",
    stack: "Python, Flask, Angular",
  },
];

function Brand() {
  return <a className="brand" href="#top" aria-label="Matteo Di Pierro, home">
    <span className="monogram" aria-hidden="true">m</span><span>matteodipierro<span className="domain">.dev</span></span>
  </a>;
}

function Experience() {
  return <section className="section" id="work" aria-labelledby="work-title">
    <div className="section-head"><h2 id="work-title">Experience</h2><Layers3 aria-hidden="true" /></div>
    <article className="career-row">
      <p className="date">2021 to present</p>
      <div className="position"><h3>Sysdig</h3><p>Senior Software Engineer</p></div>
      <div className="career-detail">
        <p>I work on the Vulnerability Management platform. I designed the core scan engine and built the vulnerability database and matching libraries behind its analysis. I used feed impact detection to reduce scan load.</p>
        <dl className="metrics">
          <div><dt>Scan throughput</dt><dd>60 to 120<span> scans/s</span></dd></div>
          <div><dt>Scan load reduction</dt><dd>~80<span>%</span></dd></div>
        </dl>
      </div>
    </article>
    <article className="career-row">
      <p className="date">2018 to 2021</p>
      <div className="position"><h3>Quantyca</h3><p>Software Engineer</p><p className="subtle">Data at Core</p></div>
      <p className="career-detail">I built cloud web apps and data pipelines, implemented monitoring and automation with the Elastic Stack, and developed stream processing solutions with Kafka.</p>
    </article>
    <article className="career-row">
      <p className="date">2013 to 2018</p>
      <div className="position"><h3>Politecnico di Milano</h3><p>Education</p></div>
      <p className="career-detail">BSc and MSc in Computer Science and Engineering, with a specialization in artificial intelligence.</p>
    </article>
    <div className="stack-row"><h3>Technical stack</h3>
      <ul>{["Go", "Kubernetes", "Docker", "PostgreSQL", "Elasticsearch", "Kafka", "Python", "Java", "AWS", "NATS", "Redis", "Prometheus"].map(tech => <li key={tech}>{tech}</li>)}</ul>
    </div>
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

export default function App() {
  return <div className="shell" id="top">
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="wrap header-inner"><Brand />
        <nav aria-label="Main navigation">
          <a href="#work">Work</a><a href="#projects">Projects</a><a href="#travel">Travel</a>
          <a className="nav-contact" href="#contact">Contact <ChevronRight size={15} aria-hidden="true" /></a>
        </nav>
      </div>
    </header>
    <main id="main" className="wrap">
      <section className="hero" aria-labelledby="name">
        <div className="intro">
          <h1 id="name">Matteo<br />Di Pierro</h1>
          <p className="role">Senior Software Engineer</p>
          <p className="intro-copy">I build scalable distributed systems, from high-throughput microservices to cloud-native container security.</p>
          <div className="hero-links">
            <a className="primary-link" href="#work">Explore my work <ArrowDown size={17} aria-hidden="true" /></a>
            <a className="text-link" href={github} target="_blank" rel="noopener noreferrer"><Github size={17} aria-hidden="true" /> GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div>
        </div>
        <Portrait />
      </section>
      <div className="profile-meta">
        <span><MapPin aria-hidden="true" size={17} />Milan, Italy</span>
        <span><Layers3 aria-hidden="true" size={17} />7+ years of experience</span>
        <a className="text-link" href={email}><Mail aria-hidden="true" size={17} />Get in touch</a>
      </div>
      <Experience /><Projects /><Travel />
      <section className="section contact" id="contact" aria-labelledby="contact-title">
        <div><h2 id="contact-title">Get in touch</h2>
          <p className="contact-copy">I enjoy working with new technologies and tackling complex engineering challenges.</p>
        </div>
        <div className="contact-links">
          <a href={email}><Mail aria-hidden="true" />Email Matteo <ArrowUpRight aria-hidden="true" /></a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer"><Linkedin aria-hidden="true" />LinkedIn <ArrowUpRight aria-hidden="true" /></a>
          <a href={github} target="_blank" rel="noopener noreferrer"><Github aria-hidden="true" />GitHub <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </section>
    </main>
    <footer><div className="wrap footer-inner"><Brand /><a className="text-link" href="#top">Back to top <ArrowUp size={16} aria-hidden="true" /></a></div></footer>
  </div>;
}
