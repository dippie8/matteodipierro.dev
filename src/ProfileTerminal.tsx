import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, Terminal } from "lucide-react";
import { email, experience, github, linkedin, projects, stack } from "./profile";
import { TRAVEL_LOCATIONS } from "./Travel";

type Result = { name: string; detail: string; href?: string };
type Entry = { command: string; results: Result[] };
const areas = ["overview", "work", "stack", "projects", "travel", "contact", "terminal"];
const catalog: Record<string, Result[]> = {
  whoami: [{ name: "Matteo Di Pierro", detail: "Senior Software Engineer in Milan, Italy. 7+ years in distributed systems, microservices and container security.", href: "#work" }],
  work: experience.map(job => ({ name: job.title, detail: [job.date, job.role, job.detail, job.title === "Sysdig" ? "60 to 120 scans/s. ~80% scan load reduction." : ""].filter(Boolean).join(" · "), href: "#work" })),
  stack: [{ name: "Core stack", detail: stack.join(", "), href: "#stack" }],
  projects: projects.map(p => ({ name: p.name, detail: p.description + " " + p.stack, href: p.href ?? "#projects" })),
  travel: TRAVEL_LOCATIONS.map(p => ({ name: p.name, detail: p.info, href: "#travel" })),
  contact: [{ name: "Email", detail: email.replace("mailto:", ""), href: email }, { name: "GitHub", detail: "dippie8", href: github }, { name: "LinkedIn", detail: "Matteo Di Pierro", href: linkedin }],
};
const help: Result[] = [
  { name: "search <words>", detail: "Find a company, technology, project or place. Plain keywords work too." },
  { name: "whoami / work / stack / projects / travel / contact", detail: "Read a section of the profile." },
  { name: "open <section>", detail: "Navigate to a profile section, for example open travel." },
  { name: "clear", detail: "Clear the terminal output. Use ↑ and ↓ to recall commands." },
];
const words = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) ?? [];

function search(query: string): Result[] {
  const tokens = words(query);
  if (!tokens.length) return [{ name: "Search the profile", detail: "Try search Kong, search Go or search Madagascar." }];
  const matches = Object.entries(catalog).flatMap(([section, results]) => results.filter(row => {
    const indexed = new Set(words([section, row.name, row.detail].join(" ")));
    return tokens.every(token => indexed.has(token));
  }));
  return matches.length ? matches : [{ name: "No matches", detail: "Try a shorter keyword, or type help to see the available commands." }];
}

export default function ProfileTerminal({ visible }: { visible: boolean }) {
  const [value, setValue] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const historyIndex = useRef(0);
  const draft = useRef("");
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (visible && output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [entries, visible]);

  function run(raw: string) {
    const command = raw.trim();
    if (!command) return;
    const commands = [...history, command].slice(-50);
    setHistory(commands);
    historyIndex.current = commands.length;
    draft.current = "";
    setValue("");
    const [verb, ...args] = command.toLowerCase().split(/\s+/);
    const arg = args.join(" ");
    let results: Result[];
    if (verb === "clear" && !arg) {
      setEntries([]);
      input.current?.focus({ preventScroll: true });
      return;
    }
    if (verb === "help" && !arg) results = help;
    else if (verb === "open" && (areas.includes(arg) || arg === "dashboard")) {
      const target = arg === "overview" ? "dashboard" : arg;
      results = [{ name: "Opened " + arg, detail: "", href: "#" + target }];
      window.location.hash = target;
    } else if (verb === "open") results = [{ name: "Available sections", detail: areas.join(", ") }];
    else if (!arg && Object.hasOwn(catalog, verb)) results = catalog[verb];
    else results = search(verb === "search" ? arg : command);
    setEntries(previous => [...previous, { command, results }].slice(-30));
    input.current?.focus({ preventScroll: true });
  }
  if (!visible) return null;
  return <section className="session" aria-label="Profile terminal">
    <div className="session-bar"><h1><Terminal size={17} aria-hidden="true" />Profile terminal</h1>
      <button type="button" onClick={() => run("help")}>help</button></div>
    <div className="session-output" ref={output} role="log" aria-label="Command output" tabIndex={0}>
      {!entries.length ? <div className="session-welcome">
        <p>Search Matteo’s profile.</p>
        <p className="subtle">Try a command</p>
        {["search Kong", "stack", "projects"].map(cmd => <button key={cmd} type="button" onClick={() => run(cmd)}>{cmd}</button>)}
      </div> : entries.map((entry, index) => <div key={index} className="transcript">
        <p className="echo"><span aria-hidden="true">$ </span>{entry.command}</p>
        {entry.results.map(row => <div className="answer" key={row.name}>
          {row.href ? <a href={row.href}>{row.name}</a> : <strong>{row.name}</strong>}
          {row.detail && <p>{row.detail}</p>}</div>)}
      </div>)}
    </div>
    <form className="command-line" onSubmit={event => { event.preventDefault(); run(value); }}>
      <label htmlFor="command"><span aria-hidden="true">$</span><span className="sr-only">Profile command or search</span></label>
      <input id="command" ref={input} value={value} maxLength={200} placeholder="Type a command…" autoComplete="off" autoCapitalize="none" spellCheck={false}
        onChange={event => { setValue(event.target.value); historyIndex.current = history.length; }}
        onKeyDown={e => {
          if (!["ArrowUp", "ArrowDown"].includes(e.key) || !history.length) return;
          e.preventDefault();
          if (historyIndex.current === history.length) draft.current = value;
          historyIndex.current = Math.max(0, Math.min(history.length, historyIndex.current + (e.key === "ArrowUp" ? -1 : 1)));
          setValue(history[historyIndex.current] ?? draft.current);
        }} />
      <button type="submit" aria-label="Run command"><CornerDownLeft size={18} aria-hidden="true" /></button>
    </form>
  </section>;
}
