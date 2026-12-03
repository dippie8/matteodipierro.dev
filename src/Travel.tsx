import { useState } from "react";
import { ArrowUpRight, MapPin, Navigation } from "lucide-react";
import worldMap from "./assets/world_map.png";
import madagascar from "./assets/madagascar.jpg";
import costaRica from "./assets/costarica.jpg";
import australia from "./assets/australia.jpg";
import cookislands from "./assets/cook.jpg";
import tanzania from "./assets/tanzania.jpg";

interface TravelLocation {
  id: string;
  name: string;
  coords: { top: string; left: string };
  photo: string;
  info: string;
  isCurrent?: boolean;
}

// --- Constants ---
export const TRAVEL_LOCATIONS: TravelLocation[] = [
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

export function TravelPreview() {
  return <section className="overview-panel travel-summary">
    <h2><a href="#travel">Travel map <ArrowUpRight aria-hidden="true" size={17} /></a></h2>
    <a className="map-preview" href="#travel" aria-label="Explore the five trips and Milan on the travel map">
      <span className="world-map"><img src={worldMap} alt="" width="1200" height="784" />
        {TRAVEL_LOCATIONS.map(location => <span key={location.id} className={location.isCurrent ? "map-dot base" : "map-dot"}
          style={location.coords} />)}
      </span>
    </a>
  </section>;
}

export default function Travel() {
  const [selected, setSelected] = useState(TRAVEL_LOCATIONS[0]);
  const [preview, setPreview] = useState<TravelLocation | null>(null);
  const place = preview ?? selected;

  function select(location: TravelLocation) {
    setSelected(location);
    setPreview(null);
  }

  return (
    <section id="travel" aria-labelledby="travel-title" className="section">
      <div className="section-head"><h1 id="travel-title">Travel map</h1><Navigation aria-hidden="true" /></div>
      <div className="atlas">
        <div className="map-board">
          <div className="world-map">
            <img src={worldMap} alt="" width="1200" height="784" loading="lazy" />
            {TRAVEL_LOCATIONS.map(location => (
              <button type="button" key={location.id} className={location.isCurrent ? "marker base" : "marker"}
                style={location.coords} aria-label={location.isCurrent ? "Milan, Italy, current base" : location.name}
                aria-pressed={selected.id === location.id} data-preview={place.id === location.id}
                onClick={() => select(location)}
                onPointerEnter={event => { if (event.pointerType === "mouse") setPreview(location); }}
                onPointerLeave={() => setPreview(null)}>
                <span />
              </button>
            ))}
          </div>
        </div>
        <figure className="travel-photo">
          <div className="travel-media">{place.photo
            ? <img src={place.photo} alt={place.name} loading="lazy" />
            : <div className="base-location"><MapPin aria-hidden="true" size={44} /></div>}</div>
          <figcaption aria-live="polite">
            <div><strong>{place.name}</strong><span>{place.info}</span></div>
            {place.photo && <a className="text-link" href={place.photo} target="_blank" rel="noopener noreferrer"
              aria-label={`Open full photo of ${place.name}`}>Full photo <ArrowUpRight size={15} aria-hidden="true" /></a>}
          </figcaption>
        </figure>
      </div>
      <div className="places" role="group" aria-label="Explore places">
        {TRAVEL_LOCATIONS.map(location => (
          <button type="button" key={location.id} aria-pressed={selected.id === location.id}
            onClick={() => select(location)}>{location.isCurrent && <MapPin size={14} aria-hidden="true" />}{location.name}</button>
        ))}
      </div>
    </section>
  );
}
