import { useState } from "react";
import { Route } from "lucide-react";
import Journeys from "./Journeys";
import HelmetScene from "./HelmetScene";

export default function Outside() {
  const [color, choose] = useState(0);
  return (
    <div id="outside">
      <div className="fieldTitle">
        <span className="micro">Life outside work</span>
        <h2>After hours</h2>
      </div>
      <Journeys chapter="trail" />
      <Journeys chapter="court" />
      <Journeys chapter="bikePoster" />
      <div className="rideScroll">
        <div className="chapter ride">
          <div>
            <span className="micro">
              <Route />
              04 / Riding gear
            </span>
            <h2>My helmet</h2>
            <img
              className="gearPrint"
              src="/portfolio/shark.webp"
              loading="lazy"
              width="1200"
              height="800"
              alt="MT Shark Danger helmet with a fluorescent shark and the Himalayas reflected in its visor"
            />
            <p>
              My MT Shark Danger inspired this 3D remix. Spin it, lift the visor
              or switch the paint.
            </p>
            <div className="swatches">
              {["Ember", "Glacier", "Citrus"].map((name, i) => (
                <button
                  key={name}
                  aria-label={name + " helmet"}
                  aria-pressed={color === i}
                  onClick={() => choose(i)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="turn">
            <HelmetScene color={color} />
          </div>
        </div>
      </div>
    </div>
  );
}
