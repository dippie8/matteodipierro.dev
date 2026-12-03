import { useEffect, useRef, useState } from "react";
import { CornerDownLeft } from "lucide-react";
import Uptime, { formatUptime } from "./Uptime";
import { email, experience, github, linkedin, projects, stack } from "./profile";
import { TRAVEL_LOCATIONS } from "./Travel";

type Result = { name: string; detail: string; href?: string };
type Entry = { command: string; results: Result[] };
const areas = ["overview", "work", "stack", "projects", "travel", "contact", "terminal"];
const catalog: Record<string, Result[]> = {
  whoami: [{ name: "Matteo Di Pierro", detail: "Senior Software Engineer in Milan, Italy. 8+ years in software engineering, working on distributed systems, microservices and container security.", href: "#work" }],
  work: experience.map(job => ({ name: job.title, detail: [job.date, job.role, job.detail, job.title === "Sysdig" ? "60 to 120 scans/s. ~80% scan load reduction." : ""].filter(Boolean).join(" · "), href: "#work" })),
  stack: [{ name: "Core stack", detail: stack.join(", "), href: "#stack" }],
  projects: projects.map(p => ({ name: p.name, detail: p.description + " " + p.stack, href: p.href ?? "#projects" })),
  travel: TRAVEL_LOCATIONS.map(p => ({ name: p.name, detail: p.info, href: "#travel" })),
  contact: [{ name: "Email", detail: email.replace("mailto:", ""), href: email }, { name: "GitHub", detail: "dippie8", href: github }, { name: "LinkedIn", detail: "Matteo Di Pierro", href: linkedin }],
};
const commands = [
  ["help", "List commands"],
  ["whoami", "Print my profile"],
  ["work", "Experience and education"],
  ["stack", "Core technologies"],
  ["projects", "Apps and repositories"],
  ["travel", "Places and field notes"],
  ["contact", "Email and social profiles"],
  ["search <words>", "Search the profile, e.g. search Kong"],
  ["open <section>", "Go to a section, e.g. open overview"],
  ["uptime", "Print system uptime"],
  ["clear", "Clear the screen"],
];
const help = commands.map(([name, detail]) => ({ name, detail }));
const commandNames = commands.map(([name]) => name.split(" ")[0]);
const initialEntry = { command: "help", results: help };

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
  const [entries, setEntries] = useState<Entry[]>([initialEntry]);
  const [history, setHistory] = useState<string[]>(["help"]);
  const [historyIndex, setHistoryIndex] = useState(1);
  const [choices, setChoices] = useState<string[]>([]);
  const draft = useRef("");
  const input = useRef<HTMLInputElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const scrollAfterRun = useRef(false);

  useEffect(() => {
    if (visible && matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [visible]);

  useEffect(() => {
    if (scrollAfterRun.current && pane.current) {
      pane.current.scrollTop = pane.current.scrollHeight;
      scrollAfterRun.current = false;
    }
  }, [entries]);

  function recall(step: number) {
    if (historyIndex === history.length) draft.current = value;
    const index = Math.max(0, Math.min(history.length, historyIndex + step));
    setHistoryIndex(index);
    setValue(history[index] ?? draft.current);
    setChoices([]);
  }

  function complete(): boolean {
    const field = input.current;
    if (!field || field.selectionStart !== value.length || field.selectionEnd !== value.length) return false;
    const match = /^(open\s+)(\w*)$/i.exec(value);
    if (!match && !/^\w+$/.test(value)) return false;
    const prefix = (match ? match[2] : value).toLowerCase();
    const matches = (match ? areas : commandNames).filter(word => word.startsWith(prefix));
    if (matches.length === 1) {
      const suffix = !match && ["open", "search"].includes(matches[0]) ? " " : "";
      const completion = (match?.[1] ?? "") + matches[0] + suffix;
      if (completion === value) return false;
      setValue(completion);
      setChoices([]);
      setHistoryIndex(history.length);
      return true;
    }
    if (matches.length > 1 && !choices.length) {
      setChoices(matches);
      return true;
    }
    return false;
  }

  function run(raw: string) {
    const command = raw.trim();
    if (!command) return;
    const nextHistory = [...history, command].slice(-50);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length);
    setValue("");
    setChoices([]);
    draft.current = "";
    scrollAfterRun.current = true;
    const [verb, ...args] = command.toLowerCase().split(/\s+/);
    const arg = args.join(" ");
    let results: Result[];
    if (verb === "clear" && !arg) {
      setEntries([]);
      return;
    }
    if (verb === "help" && !arg) results = help;
    else if (verb === "uptime" && !arg) results = [{ name: formatUptime(Date.now()), detail: "" }];
    else if (verb === "open" && (areas.includes(arg) || arg === "dashboard")) {
      const target = arg === "overview" ? "dashboard" : arg;
      results = [{ name: "Opened " + arg, detail: "", href: "#" + target }];
      window.location.hash = target;
    } else if (verb === "open") results = [{ name: "Usage: open <section>", detail: areas.join("  ") }];
    else if (verb === "search") results = search(arg);
    else if (!arg && Object.hasOwn(catalog, verb)) results = catalog[verb];
    else results = [{ name: commandNames.includes(verb) ? "Usage: " + verb : "Command not found: " + verb, detail: "Type help for commands or search <words> to search the profile." }];
    setEntries(previous => [...previous, { command, results }].slice(-30));
  }

  if (!visible) return null;
  return <section className="session" aria-label="Profile terminal">
    <header className="session-bar"><h1>Terminal</h1><Uptime /></header>
    <div className="console-pane" ref={pane} tabIndex={0} aria-label="Terminal session" role="region">
      <div role="log" aria-label="Command output">
        {entries.map((entry, index) => <div key={index} className="transcript">
          <p className="echo"><span className="prompt" aria-hidden="true">dip:~$</span> {entry.command}</p>
          <div className={entry.command.toLowerCase() === "help" ? "help-output" : "command-output"}>
            {entry.results.map(row => <div className="answer" key={row.name}>
              {row.href ? <a href={row.href}>{row.name}</a> : <strong>{row.name}</strong>}
              {row.detail && <span>{row.detail}</span>}
            </div>)}
          </div>
        </div>)}
      </div>
      <form className="command-line" onSubmit={event => {
        event.preventDefault();
        run(value);
        input.current?.focus({ preventScroll: true });
      }}>
        <label htmlFor="command"><span className="prompt" aria-hidden="true">dip:~$</span><span className="sr-only">Terminal command</span></label>
        <input id="command" ref={input} value={value} maxLength={200} aria-describedby="terminal-keys" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"
          onChange={event => { setValue(event.target.value); setHistoryIndex(history.length); setChoices([]); }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === "Tab" && complete()) event.preventDefault();
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              recall(event.key === "ArrowUp" ? -1 : 1);
            }
          }} />
        <button type="submit" className="run-command" aria-label="Run command"><CornerDownLeft size={16} aria-hidden="true" /></button>
      </form>
      {choices.length > 0 && <p className="completion-list" role="status">{choices.join("  ")}</p>}
    </div>
    <p id="terminal-keys" className="terminal-keys"><kbd>Tab</kbd> complete <span>·</span> <kbd>↑ ↓</kbd> history <span>·</span> <kbd>Enter</kbd> run</p>
  </section>;
}
