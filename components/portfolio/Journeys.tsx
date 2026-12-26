import { useState } from "react";
import { CircleDot, Mountain, Route } from "lucide-react";

const chapters = {
  trail: {
    icon: Mountain,
    label: "01 / Completed treks",
    title: "On foot",
    copy: "I’ve walked the Manaslu Circuit in Nepal and the Valley of Flowers in Uttarakhand. One hike for the skyline, the other for what’s growing at your feet.",
    pictures: [
      [
        "Manaslu Circuit",
        "manaslu",
        "Manaslu’s twin summits above a monastery and prayer flags in Nepal",
      ],
      [
        "Valley of Flowers",
        "valley",
        "A carpet of wildflowers below the glacial peaks of Uttarakhand",
      ],
    ],
  },
  court: {
    icon: CircleDot,
    label: "02 / Padel",
    title: "One more set",
    copy: "I picked up padel two years ago and fell in love with it. I’m an average player. The pro tour can probably manage without me, but I’ll always say yes to another set.",
    pictures: [
      [
        "Forehand",
        "forehand",
        "A player lunges for a forehand on a glass-walled padel court at sunset",
      ],
      [
        "Smash",
        "smash",
        "An airborne padel player winds up for an overhead smash",
      ],
    ],
  },
  bikePoster: {
    icon: Route,
    label: "03 / Motorcycle trips",
    title: "On the road",
    copy: "My ride is a Royal Enfield Interceptor. I’ve taken it up to Chitkul and around the Spiti Circuit, from the timber houses of the Baspa Valley to the stark hills around Key Monastery.",
    pictures: [
      [
        "Chitkul",
        "chitkul",
        "An Interceptor parked by the timber houses of Chitkul",
      ],
      [
        "Spiti Circuit",
        "spiti",
        "Key Monastery rising above a winding road in Spiti",
      ],
    ],
  },
};
export default function Journeys({
  chapter,
}: {
  chapter: keyof typeof chapters;
}) {
  const [choice, set] = useState(0);
  const { icon: Icon, label, title, copy, pictures } = chapters[chapter];
  const [, image, description] = pictures[choice];
  return (
    <div
      className={
        "chapter field " + chapter + (chapter === "bikePoster" ? " trail" : "")
      }
    >
      <div>
        <span className="micro">
          <Icon />
          {label}
        </span>
        <h2>{title}</h2>
        <p>{copy}</p>
        <div className="places">
          {pictures.map(([name], i) => (
            <button
              key={name}
              aria-pressed={choice === i}
              onClick={() => set(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <button
        className="print"
        onClick={() => set(1 - choice)}
        aria-label={"Show " + pictures[1 - choice][0]}
      >
        <img
          key={image}
          src={"/portfolio/" + image + ".webp"}
          loading="lazy"
          alt={description}
          width="1200"
          height="800"
        />
      </button>
    </div>
  );
}
