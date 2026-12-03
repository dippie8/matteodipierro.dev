import { useState } from "react";
import { Aperture } from "lucide-react";
import original from "./assets/profile.jpg";
import glyphs from "./assets/profile-glyphs.webp";

export default function Portrait() {
  const [showOriginal, setShowOriginal] = useState(false);

  return (
    <figure className="portrait">
      <div className="portrait-field">
        <img src={showOriginal ? original : glyphs} alt="Matteo at his desk, with glasses, a keyboard and a rubber duck"
          width="460" height="460" />
        <span className="corner top-left" aria-hidden="true" />
        <span className="corner top-right" aria-hidden="true" />
        <span className="corner bottom-left" aria-hidden="true" />
        <span className="corner bottom-right" aria-hidden="true" />
      </div>
      <figcaption>
        <span className="portrait-label"><Aperture aria-hidden="true" size={15} /> Portrait</span>
        <span className="switcher" role="group" aria-label="Portrait rendering">
          <button type="button" aria-pressed={!showOriginal} onClick={() => setShowOriginal(false)}>Glyphs</button>
          <button type="button" aria-pressed={showOriginal} onClick={() => setShowOriginal(true)}>Original</button>
        </span>
      </figcaption>
    </figure>
  );
}
