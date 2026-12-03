import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, CornerDownLeft, Terminal } from "lucide-react";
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
const shortcuts = [
  ["whoami", "Meet Matteo"],
  ["search Kong", "Find Matteo’s current role"],
  ["work", "Experience and education"],
  ["stack", "Core technologies"],
  ["projects", "Apps and repositories"],
  ["travel", "Places and field notes"],
  ["contact", "Email and social profiles"],
  ["open overview", "Go to the profile overview"],
];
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
  const [historyIndex, setHistoryIndex] = useState(0);
  const draft = useRef("");
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pane = output.current;
    if (!visible || !pane) return;
    const latest = pane.lastElementChild as HTMLElement | null;
    pane.scrollTop = entries.length && latest ? latest.offsetTop - parseFloat(getComputedStyle(pane).paddingTop) : 0;
  }, [entries, visible]);

  function recall(step: number) {
    if (historyIndex === history.length) draft.current = value;
    const index = Math.max(0, Math.min(history.length, historyIndex + step));
    setHistoryIndex(index);
    setValue(history[index] ?? draft.current);
    input.current?.focus({ preventScroll: true });
  }

  function run(raw: string) {
    const command = raw.trim();
    if (!command) return;
    const focusTarget = matchMedia("(pointer: fine)").matches || document.activeElement === input.current ? input.current : output.current;
    const commands = [...history, command].slice(-50);
    setHistory(commands);
    setHistoryIndex(commands.length);
    draft.current = "";
    setValue("");
    const [verb, ...args] = command.toLowerCase().split(/\s+/);
    const arg = args.join(" ");
    let results: Result[];
    if (verb === "clear" && !arg) {
      setEntries([]);
      focusTarget?.focus({ preventScroll: true });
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
    focusTarget?.focus({ preventScroll: true });
  }
  if (!visible) return null;
  return <section className="session" aria-label="Profile terminal">
    <header className="session-bar">
      <div><h1><Terminal size={26} aria-hidden="true" />Profile terminal</h1>
        <p>Search Matteo’s experience, projects and travels, or run a command below.</p></div>
      <div className="session-actions">
        <button type="button" onClick={() => run("help")}>Help</button>
        <button type="button" disabled={!entries.length} onClick={() => run("clear")}>Clear</button>
      </div>
    </header>
    <div className="session-output" ref={output} role="log" aria-label="Command output" tabIndex={0}>
      {!entries.length ? <div className="session-welcome">
        <h2>Commands</h2>
        <div className="command-index">{shortcuts.map(([cmd, description]) =>
          <button type="button" key={cmd} onClick={() => run(cmd)}>
            <code>{cmd}</code><span>{description}</span><CornerDownLeft size={15} aria-hidden="true" />
          </button>)}</div>
      </div> : entries.map((entry, index) => <div key={index} className="transcript">
        <p className="echo"><span aria-hidden="true">$ </span>{entry.command}</p>
        {entry.results.map(row => <div className="answer" key={row.name}>
          {row.href ? <a href={row.href}>{row.name} <ArrowUpRight size={14} aria-hidden="true" /></a> : <strong>{row.name}</strong>}
          {row.detail && <p>{row.detail}</p>}</div>)}
      </div>)}
    </div>
    <form className="command-line" onSubmit={event => { event.preventDefault(); run(value); }}>
      <label htmlFor="command"><span aria-hidden="true">$</span><span className="sr-only">Profile command or search</span></label>
      <input id="command" ref={input} value={value} maxLength={200} placeholder="Command or keywords…" autoComplete="off" autoCapitalize="none" spellCheck={false}
        onChange={event => { setValue(event.target.value); setHistoryIndex(history.length); }}
        onKeyDown={e => {
          if (!["ArrowUp", "ArrowDown"].includes(e.key) || !history.length) return;
          e.preventDefault();
          recall(e.key === "ArrowUp" ? -1 : 1);
        }} />
      <div className="command-history" role="group" aria-label="Command history">
        <button type="button" disabled={historyIndex === 0} onClick={() => recall(-1)} aria-label="Previous command" title="Previous command"><ArrowUp size={16} aria-hidden="true" /></button>
        <button type="button" disabled={historyIndex === history.length} onClick={() => recall(1)} aria-label="Next command" title="Next command"><ArrowDown size={16} aria-hidden="true" /></button>
      </div>
      <button className="run-command" type="submit" aria-label="Run command">Run <CornerDownLeft size={16} aria-hidden="true" /></button>
    </form>
  </section>;
}
