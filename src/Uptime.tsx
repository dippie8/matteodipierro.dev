import { useEffect, useState } from "react";

const boot = Date.parse("1994-12-26T00:15:00+01:00");
const day = 86_400_000;
const quarterHour = 15 * 60_000;
const rome = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
});

export function formatUptime(timestamp: number) {
  const now = Math.max(boot, timestamp);
  // A service day starts at 00:15 in Rome, regardless of the visitor’s time zone.
  const parts = rome.formatToParts(now - quarterHour);
  const part = (name: Intl.DateTimeFormatPartTypes) => Number(parts.find(p => p.type === name)?.value);
  const year = part("year"), month = part("month") - 1, date = part("day");
  const civilDay = Date.UTC(year, month, date);
  const months = (year - 1994) * 12 + month - 11 - Number(date < 26);
  const lastAnniversary = Date.UTC(1994, 11 + months, 26);
  // At 00:00 UTC Rome is 01:00 or 02:00. This gives the actual elapsed
  // seconds on the 23- and 25-hour days when daylight saving time changes.
  const offsetHours = Number(rome.formatToParts(civilDay).find(p => p.type === "hour")?.value);
  const seconds = Math.floor((now - (civilDay - offsetHours * 3_600_000 + quarterHour)) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(months / 12)}y ${pad(months % 12)}mo ${pad((civilDay - lastAnniversary) / day)}d ${pad(Math.floor(seconds / 3600))}h ${pad(Math.floor(seconds / 60) % 60)}m ${pad(seconds % 60)}s`;
}

export default function Uptime() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      timer = setTimeout(tick, 1000 - time % 1000);
    }
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", tick); };
  }, []);
  return <span className="uptime"><span>uptime</span> <span role="timer" aria-label="System uptime">{formatUptime(now)}</span></span>;
}
