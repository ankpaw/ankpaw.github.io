import { useEffect, useRef, useState, useEffectEvent } from "react";
import Link from "next/link";
import {
  Map as MapIcon,
  BookOpen,
  BriefcaseBusiness,
  Mail,
  FileText,
  Code2,
  Gamepad2,
  Wrench,
  Sun,
  Moon,
  X,
  ArrowLeft,
  ChevronRight,
  Diamond,
  Check,
  Compass,
  MousePointer2,
  Keyboard,
  Footprints,
  Menu,
} from "lucide-react";
import { projects, flows } from "../data";
import Playground from "../Playground";
import Arcade from "../arcade/Arcade";

import { type Room, door, sites, spawn, labels, rooms } from "./map";
import { runWorld, type View } from "./walk";
import { jobs, skills } from "./info";
import "./world.css";

const icons = [Code2, BriefcaseBusiness, Wrench, BookOpen, Gamepad2, Mail];
const names = {
  village: "Port Ankit",
  writing: "Library",
  arcade: "Arcade",
  contact: "Post office",
  projects: "Project lab",
  experience: "Career hall",
  skills: "Skill workshop",
};
const key = "ankit-village-v1";
const bits = (mask: number) => mask.toString(2).replaceAll("0", "").length;
type Page =
  | "menu"
  | "profile"
  | "writing"
  | "contact"
  | "playground"
  | "projects"
  | "experience"
  | "skills"
  | "quest"
  | "map";
export default function World({
  posts,
}: {
  posts: { title: string; date: string; slug: string }[];
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const app = useRef<ReturnType<typeof runWorld> | null>(null);
  const view = useRef<View>({ found: 0, night: false, still: false });
  const [night, theme] = useState(false),
    [still, reduce] = useState(false),
    [found, gather] = useState(0);
  const [visited, stamp] = useState(0),
    [near, nearby] = useState(-1),
    [room, setRoom] = useState<Room>("village");
  const [page, setPage] = useState<Page | null>(null),
    [item, select] = useState(0),
    [play, arcade] = useState<number | null>(null);
  const [notice, toast] = useState(""),
    [copied, copy] = useState(false);
  const initial = useRef(spawn);
  const spots = sites(room);
  function close() {
    dialog.current?.close();
    setPage(null);
    canvas.current?.focus({ preventScroll: true });
  }
  function show(p: Page, i = 0) {
    setPage(p);
    select(i);
    copy(false);
    if (!dialog.current?.open) dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  function visit(i: number) {
    const next = visited | (1 << i);
    stamp(next);
    try {
      localStorage.setItem(key, JSON.stringify([next, view.current.found]));
    } catch {}
  }
  function travel(i: number) {
    close();
    if (i < 0 || rooms[i] !== room) nearby(-1);
    if (i < 0) {
      const index = rooms.indexOf(room);
      initial.current = index < 0 ? spawn : door(sites("village")[index]);
      setRoom("village");
      return;
    }
    visit(i);
    initial.current = { x: 316, y: 316 };
    setRoom(rooms[i]);
  }
  function openStation(i: number) {
    if (room === "village" || i < 0) travel(i);
    else if (room === "arcade") {
      if (i === 0) launch(0);
      else show("playground");
    } else if (room === "contact") show(i ? "profile" : "contact");
    else if (room === "writing") show("writing");
    else {
      visit(6 + rooms.indexOf(room) * 6 + i);
      show(room, i);
    }
  }
  const enter = useEffectEvent(openStation);
  const collect = useEffectEvent((n: number) => {
    gather(n);
    toast(
      n === 63
        ? "All gems found! Golden trail unlocked."
        : "+1 gem · " + bits(n) + "/6",
    );
    try {
      localStorage.setItem(key, JSON.stringify([visited, n]));
    } catch {}
  });
  const hotkey = useEffectEvent((e: KeyboardEvent) => {
    if (document.querySelector("dialog[open]") || e.repeat || e.altKey) return;
    if (e.key === "Escape" && room !== "village") {
      e.preventDefault();
      travel(-1);
    }
    if (e.code === "KeyM" || ((e.metaKey || e.ctrlKey) && e.code === "KeyK")) {
      e.preventDefault();
      show("menu");
    }
  });
  useEffect(() => {
    const saved = matchMedia("(prefers-reduced-motion:reduce)");
    view.current.still = saved.matches;
    let prev = 0;
    try {
      const [v, g] = JSON.parse(localStorage.getItem(key) || "[0,0]");
      prev = Number(v) & 0xffffff;
      view.current.found = Number(g) & 63;
      view.current.still = localStorage.motion
        ? localStorage.motion === "off"
        : saved.matches;
      view.current.night = localStorage.villageNight === "yes";
    } catch {}
    const id = requestAnimationFrame(() => {
      stamp(prev);
      gather(view.current.found);
      reduce(view.current.still);
      theme(view.current.night);
    });
    function onKey(e: KeyboardEvent) {
      hotkey(e);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  useEffect(() => {
    const instance = runWorld(
      canvas.current!,
      room,
      initial.current,
      view.current,
      (i) => enter(i),
      nearby,
      (n) => collect(n),
    );
    app.current = instance;
    return () => instance.destroy();
  }, [room]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => toast(""), 2200);
    return () => clearTimeout(id);
  }, [notice]);
  function day() {
    view.current.night = !night;
    theme(!night);
    try {
      localStorage.villageNight = night ? "no" : "yes";
    } catch {}
  }
  function motion() {
    view.current.still = !still;
    reduce(!still);
    try {
      localStorage.motion = still ? "on" : "off";
    } catch {}
  }
  function walk(i: number) {
    close();
    app.current?.go(i);
  }
  function launch(i: number) {
    close();
    arcade(i);
  }
  const project = projects[item];
  const skill = skills[item];
  const job = jobs[item];
  return (
    <div className={"portfolio adventure" + (still ? " still" : "")}>
      <main
        className="overworld"
        aria-label="Ankit Pawar’s interactive portfolio"
      >
        <canvas
          className="land"
          ref={canvas}
          tabIndex={0}
          aria-label="Move with arrow keys or WASD. Press E near a building or station. Click to walk. Drag to look around. M opens the menu."
        />
        {spots.map(({ name }, i) => {
          const Icon =
            rooms.indexOf(room) >= 3
              ? icons[rooms.indexOf(room)]
              : room === "village"
                ? icons[i]
                : room === "projects"
                  ? Code2
                  : room === "skills"
                    ? Wrench
                    : BriefcaseBusiness;
          const seen =
            rooms.indexOf(room) < 3 &&
            !!(
              visited &
              (1 << (room === "village" ? i : 6 + rooms.indexOf(room) * 6 + i))
            );
          return (
            <button
              key={i}
              className={"pin" + (near === i ? " local" : "")}
              onClick={() => app.current?.go(i)}
              aria-label={"Walk to " + name}
            >
              {seen ? <Check /> : <Icon />}
              {name}
            </button>
          );
        })}
        <div className="stick" aria-hidden="true">
          <span />
        </div>
        <div className="west">
          <button
            className="identity panel"
            onClick={() => show("profile")}
            aria-label="About Ankit Pawar"
          >
            <span className="monogram">AP</span>
            <div>
              <h1>Ankit Pawar</h1>
              <small>Full Stack Developer</small>
            </div>
          </button>
          <button
            className="quest panel"
            onClick={() => show("quest")}
            aria-label="Exploration progress"
          >
            <Diamond /> {bits(found)}/6 <i /> <Compass /> {bits(visited & 63)}/6
          </button>
        </div>
        <div className="east">
          <button
            onClick={day}
            className="panel"
            title={night ? "Day mode" : "Night mode"}
            aria-label={night ? "Day mode" : "Night mode"}
          >
            {night ? <Sun /> : <Moon />}
          </button>
          <a
            href="/Ankit-Pawar.pdf"
            target="_blank"
            className="panel resumeLink"
            aria-label="Résumé"
          >
            <FileText />
            <b>Résumé</b>
          </a>
          <button
            className="panel goldButton"
            onClick={() => show("menu")}
            aria-label="Menu"
          >
            <Menu />
            <b>Menu</b>
          </button>
        </div>
        {room !== "village" && (
          <button className="return panel" onClick={() => travel(-1)}>
            <ArrowLeft /> Village <b>· {names[room]}</b>
          </button>
        )}
        <div className="bottomHud">
          {notice && (
            <div className="panel treasure" role="status">
              {notice}
            </div>
          )}
          {near >= 0 ? (
            <button
              className="panel interact goldButton"
              onClick={() => app.current?.interact()}
            >
              <kbd>E</kbd> {room === "village" ? "Enter" : "Inspect"}{" "}
              {spots[near]?.name}
              <ChevronRight />
            </button>
          ) : (
            <div className="panel instructions">
              <b>
                <Keyboard /> WASD / ↑↓←→ <i>Move</i>
              </b>
              <b>
                <MousePointer2 /> Click to walk · Drag to look
              </b>
              <b>
                <kbd>E</kbd> Interact
              </b>
              <b className="tap">
                <Footprints /> Tap to walk · Drag to look
              </b>
            </div>
          )}
        </div>
        <button
          aria-label="Map"
          className="panel mapButton"
          onClick={() => show("map")}
        >
          <MapIcon /> <b>Map</b>
        </button>
      </main>
      <dialog
        ref={dialog}
        className={"story" + (page === "playground" ? " lab" : "")}
        aria-label={page || "Portfolio"}
        onCancel={() => setPage(null)}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div className="sheet">
          <div className="stripe">
            <b>
              {names[room]} / {page}
            </b>
            <button onClick={close} aria-label="Close">
              <X />
            </button>
          </div>
          {page === "menu" && (
            <>
              <h2>Explore</h2>
              <div className="directory">
                {labels.village.map((name, i) => {
                  const Icon = icons[i];
                  return (
                    <button key={name} onClick={() => travel(i)}>
                      <Icon />
                      {name}
                    </button>
                  );
                })}
              </div>
              <div className="links">
                <button onClick={() => show("profile")}>About Ankit</button>
                <button onClick={() => show("playground")}>
                  Architecture playground
                </button>
                <button onClick={() => show("quest")}>Quest log</button>
                <button onClick={motion}>
                  {still ? "Enable motion" : "Reduce motion"}
                </button>
                <a href="#classic" onClick={close}>
                  Classic portfolio ↗
                </a>
                <a href="/Ankit-Pawar.pdf" target="_blank">
                  Résumé ↗
                </a>
              </div>
            </>
          )}
          {page === "map" && (
            <>
              <h2>{names[room]}</h2>
              <p>Choose a destination to walk there.</p>
              <div className="directory">
                {spots.map((s, i) => (
                  <button key={i} onClick={() => walk(i)}>
                    <Footprints />
                    {s.name}
                  </button>
                ))}
              </div>
              {room !== "village" && (
                <button className="go" onClick={() => travel(-1)}>
                  Back to village
                </button>
              )}
            </>
          )}
          {page === "quest" && (
            <>
              <h2>Quest log</h2>
              <p>
                Visit six buildings, inspect all 18 stations and collect the
                golden gems on the paths. Your progress stays in this browser.
              </p>
              {[
                "Buildings",
                "Project stations",
                "Career milestones",
                "Skill stations",
                "Golden gems",
              ].map((s, i) => {
                const n =
                  i === 4 ? bits(found) : bits((visited >> (6 * i)) & 63);
                return (
                  <div className="meter" key={s}>
                    {s}
                    <progress max={6} value={n} />
                    {n}/6
                  </div>
                );
              })}
              <p>
                {found === 63
                  ? "Golden trail unlocked!"
                  : "Collect all six gems to unlock a golden trail."}
              </p>
              <p>
                Use WASD or arrow keys to move, Shift to run and E to interact.
                Press Esc to leave a room or M for the menu. On touchscreens,
                use the thumbstick or tap where you want to go. Drag to look
                around, scroll to zoom or press F to face forward. Q and R
                rotate the camera.
              </p>
            </>
          )}
          {page === "profile" && (
            <>
              <h2>Ankit Pawar</h2>
              <strong>Principal Software Engineer at OSTTRA</strong>
              <p>
                I’m a full stack developer in Gurugram, India. I build financial
                software and AI tools, from trading interfaces and reporting
                workflows to a demo builder for non-technical teams.
              </p>
              <div className="links">
                <button onClick={() => travel(0)}>Explore my projects →</button>
                <Link href="/about">About me ↗</Link>
                <button onClick={() => show("contact")}>Get in touch</button>
              </div>
            </>
          )}
          {page === "projects" && (
            <>
              <h2>{project.name}</h2>
              <strong>{project.tech}</strong>
              <p>{project.problem}</p>
              <h3>My role</h3>
              <p>{project.role}</p>
              <h3>Outcome</h3>
              <p>{project.result}</p>
              <div className="links">
                {item < flows.length && (
                  <button onClick={() => show("playground", item)}>
                    Trace the architecture →
                  </button>
                )}
                <button onClick={() => launch(item)}>
                  Play level {item + 1} →
                </button>
              </div>
            </>
          )}
          {page === "experience" && (
            <>
              <h2>{labels.experience[item]}</h2>
              <strong>{job[0]}</strong>
              <p>{job[1]}</p>
              <p>{job[2]}</p>
              <strong>{job[3]}</strong>
              <div className="links">
                <Link href="/experience">Full career timeline ↗</Link>
              </div>
            </>
          )}
          {page === "skills" && (
            <>
              <h2>{skill[0]}</h2>
              <strong>{skill[1]}</strong>
              <p>{skill[2]}</p>
              <button className="go" onClick={() => show("projects", skill[3])}>
                See {projects[skill[3]].name} →
              </button>
            </>
          )}
          {page === "playground" && (
            <Playground initial={item < 3 ? item : 0} />
          )}
          {page === "writing" && (
            <>
              <h2>Writing</h2>
              {posts.map((post) => (
                <Link
                  className="storyLink"
                  key={post.slug}
                  href={"/blog/" + post.slug}
                >
                  {post.title} ↗
                </Link>
              ))}
              <Link className="storyLink" href="/blog">
                All articles →
              </Link>
            </>
          )}
          {page === "contact" && (
            <>
              <h2>Get in touch</h2>
              <a className="storyLink" href="mailto:iamankitpawar@gmail.com">
                iamankitpawar@gmail.com ↗
              </a>
              <div className="links">
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        "iamankitpawar@gmail.com",
                      );
                      copy(true);
                    } catch {
                      prompt("Copy email", "iamankitpawar@gmail.com");
                    }
                  }}
                >
                  {copied ? "Copied!" : "Copy email"}
                </button>
                <Link href="/contact">Send a message</Link>
                <a href="https://github.com/ankpaw">GitHub ↗</a>
                <a href="https://www.linkedin.com/in/iamankitpawar/">
                  LinkedIn ↗
                </a>
              </div>
            </>
          )}
          {page !== "menu" && page !== "map" && (
            <button className="back" onClick={close}>
              <ArrowLeft /> Keep exploring
            </button>
          )}
        </div>
      </dialog>
      <Arcade
        still={still}
        request={play}
        dismiss={() => arcade(null)}
        terminal={() => show("menu")}
        study={(i) => show("projects", i)}
      />
    </div>
  );
}
