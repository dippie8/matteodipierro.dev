import { useEffect, useRef, useState } from "react";
import cutout from "./assets/tanzania-portrait.webp";

const columns = 112;
const rows = 77;
const alphabet = "matteoDiPierro/Kong:ControlPlane.Go+Kubernetes*Docker@PostgreSQL";
type Cell = { x: number; y: number; tone: number; glyph: string };

export default function Portrait() {
  const [original, setOriginal] = useState(false);
  const [ready, setReady] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (original || !canvas || !ctx) return;
    let active = true;
    let frame = 0;
    let width = 0;
    let cellWidth = 0;
    let cellHeight = 0;
    let pixelRatio = 1;
    let pointer = { x: -1, y: -1, time: -Infinity };
    let sweepStart = -Infinity;
    let direction = 1;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const base = document.createElement("canvas");
    const cells: Cell[] = [];
    const tones = ["#112317", "#233f29", "#385f3f", "#497f4d", "#63a962", "#82d87a", "#a3f398", "#d0ffc2"];
    const image = new Image();
    image.src = cutout;

    function resize() {
      if (!cells.length) return;
      width = canvas.clientWidth;
      if (!width) return;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      base.width = canvas.width = Math.round(width * pixelRatio);
      base.height = canvas.height = Math.round(canvas.clientHeight * pixelRatio);
      cellWidth = width / columns;
      cellHeight = canvas.clientHeight / rows;
      const baseCtx = base.getContext("2d")!;
      for (const context of [baseCtx, ctx]) {
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        context.font = `650 ${cellHeight * 1.03}px "Martian Mono", monospace`;
        context.textBaseline = "middle";
        context.textAlign = "center";
      }
      for (const c of cells) {
        baseCtx.fillStyle = tones[c.tone];
        baseCtx.globalAlpha = c.tone * .034;
        baseCtx.fillRect(c.x * cellWidth, c.y * cellHeight, cellWidth, cellHeight);
        baseCtx.globalAlpha = 1;
        baseCtx.fillText(c.glyph, (c.x + .5) * cellWidth, (c.y + .5) * cellHeight, cellWidth);
      }
      requestDraw();
    }

    function draw(now: number) {
      frame = 0;
      ctx.clearRect(0, 0, width, canvas.clientHeight);
      ctx.drawImage(base, 0, 0, width, canvas.clientHeight);
      if (motion.matches) return;
      const progress = Math.max(0, (now - sweepStart) / 850);
      const heat = Math.min(1, Math.max(0, 1 - (now - pointer.time) / 510));
      const sweeping = progress <= 1;
      if (!heat && !sweeping) return;
      const band = (direction > 0 ? progress : 1 - progress) * (rows + 16) - 8;
      for (const c of cells) {
        const distance = Math.hypot((c.x - pointer.x) / 15, (c.y - pointer.y) / 10);
        const intensity = Math.max(heat * (1 - distance), sweeping ? (1 - Math.abs(c.y - band) / 6) * .78 : 0);
        if (intensity <= 0) continue;
        ctx.clearRect(c.x * cellWidth, c.y * cellHeight, cellWidth, cellHeight);
        ctx.fillStyle = tones[Math.min(7, c.tone + Math.ceil(intensity * 5))];
        const letter = intensity > .23 ? alphabet[(c.x + c.y + Math.floor(now / 83)) % alphabet.length] : c.glyph;
        ctx.fillText(letter, (c.x + .5) * cellWidth, (c.y + .5) * cellHeight, cellWidth);
      }
      requestDraw();
    }

    function requestDraw() {
      if (active && !frame && cells.length) frame = requestAnimationFrame(draw);
    }
    function onPointer(e: PointerEvent) {
      if (motion.matches) return;
      const r = canvas.getBoundingClientRect();
      pointer = { x: (e.clientX - r.left) / cellWidth, y: (e.clientY - r.top) / cellHeight, time: performance.now() };
      requestDraw();
    }
    function sweep(sign: number) {
      const now = performance.now();
      if (motion.matches || now - sweepStart < 550) return;
      direction = sign;
      sweepStart = now;
      requestDraw();
    }
    const onWheel = (e: WheelEvent) => { if (e.deltaY) sweep(Math.sign(e.deltaY)); };
    let previousScroll = window.scrollY;
    const onScroll = () => {
      sweep(Math.sign(window.scrollY - previousScroll));
      previousScroll = window.scrollY;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    Promise.all([image.decode(), document.fonts.load('650 12px "Martian Mono"')]).then(() => {
      if (!active) return;
      const sample = document.createElement("canvas");
      sample.width = columns;
      sample.height = rows;
      const sampler = sample.getContext("2d")!;
      sampler.drawImage(image, 0, 0, columns, rows);
      const { data } = sampler.getImageData(0, 0, columns, rows);
      for (let index = 0; index < columns * rows; index++) {
        const i = index * 4;
        const opacity = data[i + 3] / 255;
        if (opacity < .12) continue;
        const light = (.25 * data[i] + .55 * data[i + 1] + .2 * data[i + 2]) / 255;
        const exposure = Math.max(0, (light - .20) / .47);
        const tone = Math.min(7, Math.floor(Math.pow(exposure, .85) * opacity * 8));
        cells.push({ x: index % columns, y: Math.floor(index / columns), tone, glyph: tone < 2 ? "." : alphabet[index % alphabet.length] });
      }
      resize();
      setReady(true);
      sweep(1);
    }).catch(() => { if (active) setReady(false); });
    canvas.addEventListener("pointermove", onPointer);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", requestDraw);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", requestDraw);
    };
  }, [original]);

  return <figure className="portrait">
    <div className="portrait-field" role="img" aria-label="Front-facing portrait of Matteo wearing a sun hat in Tanzania">
      <img src={cutout} alt="" width="224" height="224" hidden={!original && ready} />
      {!original && <canvas ref={canvasRef} aria-hidden="true" />}
    </div>
    <figcaption className="switcher" aria-label="Portrait rendering">
      {["Glyphs", "Original"].map((label, index) => <button key={label} type="button" aria-pressed={original === Boolean(index)}
        onClick={() => { if (original !== Boolean(index)) { setReady(false); setOriginal(Boolean(index)); } }}>{label}</button>)}
    </figcaption>
  </figure>;
}
