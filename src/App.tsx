/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Terminal,
  Cpu,
  Globe,
  Code2,
  Database,
  Layers,
  Play,
  Lock,
  X,
  MapPin,
  Activity,
  ChevronRight,
  Monitor,
  Github,
  Linkedin,
  Mail,
  ExternalLink,
} from "lucide-react";
import profilePic from "./assets/profile.jpg";
import worldMap from "./assets/world_map.png";
import madagascar from "./assets/madagascar.jpg";
import costaRica from "./assets/costarica.jpg";
import australia from "./assets/australia.jpg";
import cookislands from "./assets/cook.jpg";
import tanzania from "./assets/tanzania.jpg";

import { createPortal } from "react-dom";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function useAnchorRect<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null);
  const [rect, setRect] = React.useState<DOMRect | null>(null);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => setRect(el.getBoundingClientRect());
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);

    // cattura anche scroll su container interni (tu hai overflow)
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, []);

  return { ref, rect };
}

const TooltipPortal = ({
  anchorRect,
  visible,
  children,
  preferredWidth = 288, // ~ w-72
}: {
  anchorRect: DOMRect | null;
  visible: boolean;
  children: React.ReactNode;
  preferredWidth?: number;
}) => {
  const tipRef = React.useRef<HTMLDivElement | null>(null);
  const [tipSize, setTipSize] = React.useState<{ w: number; h: number }>({
    w: preferredWidth,
    h: 220,
  });

  React.useLayoutEffect(() => {
    if (!visible) return;
    if (!tipRef.current) return;
    const r = tipRef.current.getBoundingClientRect();
    setTipSize({ w: r.width, h: r.height });
  }, [visible, children]);

  if (!visible || !anchorRect) return null;

  const padding = 12;
  const gap = 10;

  // Preferenza: sotto + centrato
  let x = anchorRect.left + anchorRect.width / 2 - tipSize.w / 2;
  let y = anchorRect.bottom + gap;

  // clamp orizzontale
  x = clamp(x, padding, window.innerWidth - tipSize.w - padding);

  // se sotto non c’è spazio, mettilo sopra
  if (y + tipSize.h > window.innerHeight - padding) {
    y = anchorRect.top - tipSize.h - gap;
  }
  // clamp verticale
  y = clamp(y, padding, window.innerHeight - tipSize.h - padding);

  return createPortal(
    <div
      ref={tipRef}
      style={{
        position: "fixed",
        left: x,
        top: y,
        width: preferredWidth,
        zIndex: 99999,
      }}
      className="terminal-border-cyan bg-black p-1 shadow-[0_0_40px_rgba(0,255,255,0.6)]"
    >
      {children}
    </div>,
    document.body,
  );
};

// --- Types ---
type View = "ROOT" | "DASHBOARD";

interface TravelLocation {
  id: string;
  name: string;
  coords: { top: string; left: string };
  photo: string;
  info: string;
  isCurrent?: boolean;
}

// --- Constants ---
const TRAVEL_LOCATIONS: TravelLocation[] = [
  {
    id: "madagascar",
    name: "Madagascar",
    coords: { top: "64%", left: "61.5%" },
    photo: madagascar,
    info: "Nature & Lemurs",
  },
  {
    id: "costarica",
    name: "Costa Rica",
    coords: { top: "50%", left: "23%" },
    photo: costaRica,
    info: "Pura Vida & Rainforests",
  },
  {
    id: "australia",
    name: "Australia",
    coords: { top: "71%", left: "87%" },
    photo: australia,
    info: "Uluṟu",
  },
  {
    id: "cookislands",
    name: "Cook Islands",
    coords: { top: "65%", left: "3.5%" },
    photo: cookislands,
    info: "Aitutaki Island",
  },
  {
    id: "tanzania",
    name: "Tanzania",
    coords: { top: "57%", left: "58%" },
    photo: tanzania,
    info: "Serengeti",
  },
  {
    id: "milan",
    name: "Milan, IT",
    coords: { top: "32%", left: "50.5%" },
    photo: "",
    info: "Current Base",
    isCurrent: true,
  },
];

const PROJECT_RUN_LINK_PLACEHOLDER = "https://replace-me.invalid";

// --- Components ---

const Scanline = () => <div className="scanline" />;

const TerminalHeader = ({
  title,
  onClose,
  variant = "green",
}: {
  title: string;
  onClose?: () => void;
  variant?: "green" | "cyan";
}) => (
  <div
    className={`${variant === "green" ? "terminal-header" : "terminal-header-cyan"} px-3 py-1 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest`}
  >
    <span>{title}</span>
    {onClose && <X className="w-3 h-3 cursor-pointer" onClick={onClose} />}
  </div>
);

const Card = ({
  title,
  children,
  className = "",
  variant = "green",
  noPadding = false,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  variant?: "green" | "cyan";
  noPadding?: boolean;
}) => (
  <section
    className={`terminal-border${variant === "cyan" ? "-cyan" : ""} flex flex-col relative overflow-hidden bg-black/60 backdrop-blur-md ${className}`}
  >
    <TerminalHeader title={title} variant={variant} />
    <div
      className={`flex-1 ${noPadding ? "" : "p-4 md:p-6"} ${noPadding ? "overflow-hidden" : "overflow-y-auto custom-scrollbar"}`}
    >
      {children}
    </div>
  </section>
);

const RootView = ({ onEnter }: { onEnter: () => void }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="flex-1 flex flex-col items-center justify-center relative px-4"
  >
    <div className="text-center space-y-4 mb-12">
      <motion.h1
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="text-4xl md:text-7xl font-bold tracking-tighter text-[#00FF41] glitch-text"
      >
        MATTEO DI PIERRO
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8 }}
        transition={{ delay: 0.5 }}
        className="text-lg md:text-2xl font-light tracking-[0.3em] text-terminal-cyan"
      >
        SOFTWARE ENGINEER
      </motion.p>
    </div>

    <motion.button
      whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0, 255, 65, 0.4)" }}
      whileTap={{ scale: 0.95 }}
      onClick={onEnter}
      className="group relative flex items-center gap-4 px-8 py-4 border-2 terminal-border hover:bg-[#00FF41] hover:text-black transition-all duration-300"
    >
      <span className="text-lg font-bold tracking-widest">
        &gt; RUN DASHBOARD.SH
      </span>
      <Terminal className="w-5 h-5 transition-transform group-hover:translate-x-2" />
    </motion.button>

    <div className="absolute bottom-8 left-8 text-[10px] opacity-30 font-mono space-y-1 hidden md:block">
      <div>LAT: 45.4642° N</div>
      <div>LNG: 9.1900° E</div>
    </div>
    <div className="absolute bottom-8 right-8 text-[10px] opacity-30 font-mono text-right space-y-1 hidden md:block">
      <div>KERNEL: MT_4.2.0</div>
      <div>SHELL: ZSH</div>
    </div>
  </motion.div>
);

const DashboardView = () => {
  const [hoveredLocationId, setHoveredLocationId] = useState<string | null>(
    null,
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 overflow-y-auto md:overflow-auto md:max-h-[calc(100vh-80px)] custom-scrollbar"
    >
      {/* Bio Section */}
      <Card title="matteo_bio.sh">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="terminal-border p-1 bg-black shrink-0">
            <img
              alt="Matteo Profile"
              className="w-24 h-24 md:w-32 md:h-32 object-cover"
              src={profilePic}
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl md:text-2xl font-bold uppercase">
              Matteo Di Pierro
            </h1>
            <p className="text-xs text-terminal-cyan font-bold tracking-wider">
              SOFTWARE ENGINEER
            </p>
            <div className="text-[10px] opacity-60 space-y-0.5">
              <p>UID: 1000 (matteo)</p>
              <p>LOC: MILAN</p>
            </div>
          </div>
        </div>
        <div className="mt-6 border-l-2 terminal-border pl-4 space-y-4 text-sm leading-relaxed">
          <p>
            I'm a Senior Software Engineer with 7+ years of experience building
            scalable distributed systems.
          </p>
          <p>
            Specialized in high-throughput microservices architectures,
            cloud-native technologies, and container security.
          </p>
          <p>
            Passionate about working with cutting-edge technologies and tackling
            complex engineering challenges.
            <span className="cursor-block" />
          </p>
        </div>
      </Card>

      {/* Career Section */}
      <Card title="ls -la /mnt/career" variant="cyan">
        <div className="font-mono text-[11px] space-y-4">
          <div className="opacity-50">total 48</div>

          <div className="space-y-2">
            <div className="flex gap-4">
              <span className="w-20 opacity-50">drwxr-xr-x</span>
              <span className="w-16 text-terminal-cyan font-bold">
                2021-NOW
              </span>
              <span className="text-[#00FF41]">SYSDIG.bin</span>
            </div>
            <div className="pl-4 opacity-70 border-l border-[#00FF41]/20 ml-2 space-y-1">
              <p>
                &gt; Senior Software Engineer, Vulnerability Management platform
              </p>
              <p>&gt; Designed core scan engine handling 60-120 scans/sec</p>
              <p>&gt; Built vuln DB & matching libs for richer analysis</p>
              <p>&gt; Reduced scan load by ~80% via feed impact detection</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex gap-4">
              <span className="w-20 opacity-50">drwxr-xr-x</span>
              <span className="w-16 text-terminal-cyan font-bold">2018-21</span>
              <span className="text-[#00FF41]">QUANTYCA_DATA_AT_CORE.sys</span>
            </div>
            <div className="pl-4 opacity-70 border-l border-[#00FF41]/20 ml-2 space-y-1">
              <p>
                &gt; Software Engineer building cloud web apps & data pipelines
              </p>
              <p>&gt; Implemented monitoring & automation with Elastic Stack</p>
              <p>&gt; Developed Kafka-based stream processing solutions</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex gap-4">
              <span className="w-20 opacity-50">drwxr-xr-x</span>
              <span className="w-16 text-terminal-cyan font-bold">2013-18</span>
              <span className="text-[#00FF41]">POLIMI_CS_ENG.edu</span>
            </div>
            <div className="pl-4 opacity-70 border-l border-[#00FF41]/20 ml-2 space-y-1">
              <p>&gt; BSc & MSc in Computer Science and Engineering</p>
              <p>&gt; AI specialization at Politecnico di Milano</p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#00FF41]/20">
            <div className="flex gap-2 mb-3">
              <span className="opacity-50">dip@terminal:~$</span>
              <span className="animate-pulse">cat stack.cfg</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {[
                "GO",
                "KUBERNETES",
                "DOCKER",
                "POSTGRESQL",
                "ELASTICSEARCH",
                "KAFKA",
                "PYTHON",
                "JAVA",
                "AWS",
                "NATS",
                "REDIS",
                "PROMETHEUS",
              ].map((tech) => (
                <div
                  key={tech}
                  className="bg-cyan-900/20 p-1.5 border border-terminal-cyan/50 text-center text-[9px] font-bold hover:bg-terminal-cyan/20 transition-colors text-terminal-cyan"
                >
                  {tech}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Projects Section */}
      <Card title="~/projects_active">
        <div className="flex flex-col gap-4">
          {[
            {
              id: "01",
              name: "TABLE_FOOTBALL_TOURNAMENTS",
              status: "STABLE",
              desc: "Mobile app for managing table football tournaments & statistics. Tech: Flutter, Go, GraphQL, MongoDB, CircleCI.",
              color: "text-terminal-cyan",
              borderColor: "border-terminal-cyan",
              runHref: "https://github.com/dippie8/fubalapp-graphql",
            },
            {
              id: "02",
              name: "ONLINE_CONDO_MEETING",
              status: "PRIVATE",
              desc: "Serverless web app for video conferencing & voting in condominium meetings. Tech: VueJS, Zoom SDK, MongoDB, AWS Lambda, API Gateway.",
              color: "opacity-50",
              borderColor: "border-[#00FF41]/30",
              locked: true,
            },
            {
              id: "03",
              name: "BOTBUSTER",
              status: "PRIVATE",
              desc: "Web app using AI to detect Twitter bots and infer their intent (spam/NSFW/fake news). Tech: Python, Flask, Angular.",
              color: "opacity-50",
              borderColor: "border-[#00FF41]/30",
              locked: true,
            },
            // { id: '03', name: 'BOTBUSTER', status: 'LEGACY', desc: 'Web app using AI to detect Twitter bots and infer their intent (spam/NSFW/fake news). Tech: Python, Flask, Angular.', color: 'text-[#00FF41]', borderColor: 'border-[#00FF41]', runHref: 'https://github.com/dippie8/botbuster' }
          ].map((project) => (
            <div
              key={project.id}
              className={`terminal-border${project.id === "01" ? "-cyan" : ""} p-4 group hover:bg-[#00FF41]/5 transition-colors`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold">
                  [{project.id}] {project.name}
                </span>
                <span
                  className={`text-[9px] border px-1 font-bold ${project.color} ${project.borderColor}`}
                >
                  {project.status}
                </span>
              </div>
              <p className="text-[10px] opacity-70 mb-4">{project.desc}</p>
              {project.locked ? (
                <button
                  disabled
                  className={`w-full py-2 text-[10px] font-bold border ${project.id === "01" ? "terminal-border-cyan hover:bg-terminal-cyan" : "terminal-border hover:bg-[#00FF41]"} transition-all flex items-center justify-center gap-2 opacity-40 cursor-not-allowed`}
                >
                  <Lock className="w-3 h-3" />
                  [LOCKED]
                </button>
              ) : (
                <a
                  href={project.runHref ?? PROJECT_RUN_LINK_PLACEHOLDER}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Run ${project.name}`}
                  className={`w-full py-2 text-[10px] font-bold border ${project.id === "01" ? "terminal-border-cyan hover:bg-terminal-cyan" : "terminal-border hover:bg-[#00FF41]"} transition-all flex items-center justify-center gap-2 hover:text-black`}
                >
                  <Play className="w-3 h-3" />
                  [RUN]
                </a>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Map Section */}
      <Card
        title="geo_tracker_live.map"
        variant="cyan"
        className="h-[350px] md:h-full"
        noPadding
      >
        <div className="h-full w-full relative bg-[#050505] overflow-hidden">
          {/* Grid Background */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "linear-gradient(#00FFFF 1px, transparent 1px), linear-gradient(90deg, #00FFFF 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          <div className="absolute inset-0 flex items-center justify-center">
            {/* World Map Background - Using a high-contrast version and simpler filters */}
            <img
              src={worldMap}
              alt="World Map"
              className="w-full h-full object-fill opacity-50 invert brightness-150 contrast-150"
              referrerPolicy="no-referrer"
            />

            {/* Travel Markers */}
            {TRAVEL_LOCATIONS.map((loc) => {
              const isHovered = hoveredLocationId === loc.id;
              const { ref: anchorRef, rect: anchorRect } =
                useAnchorRect<HTMLDivElement>();

              return (
                <div
                  key={loc.id}
                  className={`absolute ${isHovered ? "z-50" : "z-10"}`}
                  style={{ top: loc.coords.top, left: loc.coords.left }}
                  onMouseEnter={() => setHoveredLocationId(loc.id)}
                  onMouseLeave={() => setHoveredLocationId(null)}
                >
                  <div className="relative -translate-x-1/2 -translate-y-1/2">
                    {loc.isCurrent ? (
                      <div className="relative" ref={anchorRef}>
                        <div className="w-4 h-4 bg-terminal-cyan rounded-full animate-ping absolute" />
                        <div className="w-4 h-4 bg-terminal-cyan rounded-full relative z-10 shadow-[0_0_15px_#00FFFF] flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-black rounded-full" />
                        </div>
                      </div>
                    ) : (
                      <div className="relative" ref={anchorRef}>
                        <div className="w-3 h-3 bg-[#00FF41] rounded-full relative z-10 shadow-[0_0_10px_#00FF41]" />
                      </div>
                    )}

                    {/* TOOLTIP in PORTAL (solo non-current) */}
                    {!loc.isCurrent && (
                      <TooltipPortal
                        anchorRect={anchorRect}
                        visible={isHovered}
                        preferredWidth={288}
                      >
                        <div className="flex justify-between items-center mb-1 pb-1 border-b border-terminal-cyan/30">
                          <span className="text-[10px] font-bold text-terminal-cyan uppercase truncate pr-2">
                            {loc.name}
                          </span>
                          <ExternalLink className="w-2 h-2 text-terminal-cyan shrink-0" />
                        </div>
                        <img
                          alt={loc.name}
                          className="w-full aspect-video object-cover brightness-110 border border-terminal-cyan/20 mb-1"
                          src={loc.photo}
                          referrerPolicy="no-referrer"
                        />
                        <p className="text-[10px] text-terminal-cyan uppercase font-bold tracking-tight bg-cyan-900/50 p-1 text-center leading-tight">
                          {loc.info}
                        </p>
                      </TooltipPortal>
                    )}

                    {/* Label current location: puoi lasciarla com’è, o portalarla anche lei */}
                    {loc.isCurrent && (
                      <div className="absolute top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-terminal-cyan text-black text-[6px] font-bold px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-[0_0_10px_#00FFFF]">
                        NODE_ACTIVE: {loc.name}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="absolute bottom-3 left-3 p-1.5 bg-black/90 border terminal-border-cyan text-[7px] space-y-0.5 backdrop-blur-md z-20">
            <div className="flex gap-3 text-terminal-cyan">
              <span className="flex items-center gap-1">
                <MapPin className="w-2 h-2" /> GEO_V4.0
              </span>
              <span className="opacity-20">|</span>
              <span>NODES: {TRAVEL_LOCATIONS.length}</span>
            </div>
            <div className="text-[#00FF41] font-bold flex items-center gap-1">
              <Activity className="w-2 h-2" /> UPLINK: SECURE
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default function App() {
  const [view, setView] = useState<View>("ROOT");

  return (
    <div className="min-h-screen flex flex-col relative selection:bg-terminal-cyan selection:text-black">
      <Scanline />

      {/* Top Navigation */}
      <header className="border-b terminal-border bg-black z-50 sticky top-0">
        <nav className="flex h-12">
          <div className="hidden md:flex flex-1 items-center px-6 text-[10px] opacity-40 font-mono tracking-widest">
            SYS_STATUS: READY // M_DP_OS_V1.0
          </div>
          <div className="flex w-full md:w-auto">
            <button
              onClick={() => setView("ROOT")}
              className={`flex-1 md:flex-none flex items-center px-6 md:px-8 border-l terminal-border text-[10px] font-bold transition-all ${view === "ROOT" ? "bg-[#00FF41] text-black" : "opacity-50 hover:opacity-100 hover:bg-[#00FF41]/10"}`}
            >
              00. ROOT
            </button>
            <button
              onClick={() => setView("DASHBOARD")}
              className={`flex-1 md:flex-none flex items-center px-6 md:px-8 border-l terminal-border text-[10px] font-bold transition-all ${view === "DASHBOARD" ? "bg-terminal-cyan text-black border-terminal-cyan" : "opacity-50 hover:opacity-100 hover:bg-terminal-cyan/10"}`}
            >
              01. DASHBOARD
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        <AnimatePresence mode="wait">
          {view === "ROOT" ? (
            <div key="root" className="flex-1 flex flex-col">
              <RootView onEnter={() => setView("DASHBOARD")} />
            </div>
          ) : (
            <div key="dashboard" className="flex-1 flex flex-col">
              <DashboardView />
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Status Bar with Social Links */}
      <footer className="terminal-border border-t bg-black px-4 md:px-6 py-2 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0 text-[9px] md:text-[10px] z-50 sticky bottom-0">
        <div className="flex gap-4 md:gap-8 order-2 md:order-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#00FF41] rounded-full shadow-[0_0_5px_#00FF41] animate-pulse" />
            <span className="hidden sm:inline">SYSTEM:</span> ONLINE
          </div>
          <div className="flex items-center gap-2">
            <span className="text-terminal-cyan font-bold">UPTIME:</span>
            <span>
              {(() => {
                // Reference date: 1994-12-26 00:15:00 CET (Central European Time)
                // CET is UTC+1; we'll use Date.UTC for precision.
                const ref = Date.UTC(1994, 11, 26, 23, 15, 0); // 23:15 UTC is 00:15 CET
                const now = Date.now();
                let diff = Math.floor((now - ref) / 1000); // difference in seconds

                const years = Math.floor(diff / (365.25 * 24 * 3600));
                diff -= years * 365.25 * 24 * 3600;
                const days = Math.floor(diff / (24 * 3600));
                diff -= days * 24 * 3600;
                const hours = Math.floor(diff / 3600);
                diff -= hours * 3600;
                const minutes = Math.floor(diff / 60);
                const seconds = diff % 60;

                return `${years}y ${days}d ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
              })()}
            </span>
          </div>
        </div>

        {/* Social Links */}
        <div className="flex items-center gap-6 order-1 md:order-2">
          <a
            href="https://github.com/dippie8"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-terminal-cyan transition-colors group"
          >
            <Github className="w-3.5 h-3.5" />
            <span className="hidden xs:inline group-hover:underline">
              GITHUB
            </span>
          </a>
          <a
            href="https://linkedin.com/in/matteo-di-pierro/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-terminal-cyan transition-colors group"
          >
            <Linkedin className="w-3.5 h-3.5" />
            <span className="hidden xs:inline group-hover:underline">
              LINKEDIN
            </span>
          </a>
          <a
            href="mailto:matteo.dipierro@proton.me"
            className="flex items-center gap-2 hover:text-terminal-cyan transition-colors group"
          >
            <Mail className="w-3.5 h-3.5" />
            <span className="hidden xs:inline group-hover:underline">
              EMAIL
            </span>
          </a>
        </div>

        <div className="hidden md:flex gap-6 opacity-40 font-mono order-3">
          <span>PID: 4092</span>
          <span>TTY: /DEV/PTS/0</span>
          <span>MEM: 420.5MB</span>
        </div>
      </footer>
    </div>
  );
}
