import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  Plus,
  Minus,
  X,
  Box,
} from "lucide-react";
import { projects } from "./data";
import { jobs, skills } from "./world/info";
import { labels } from "./world/map";
import Playground from "./Playground";
import "./racing.css";

const nav = [
  ["Work", "grid"],
  ["Career", "career"],
  ["Playground", "lab"],
  ["Writing", "notes"],
  ["Contact", "connect"],
];
const paint = ["Volt", "Glacier", "Flare"];
const types = [
  "AI tooling",
  "Investment data",
  "Fund operations",
  "Trading",
  "UI platform",
  "Developer tools",
];
function Mark() {
  return (
    <svg
      width="76"
      height="44"
      viewBox="0 0 106 54"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="M0 50 44 4h14l-2 46H42l1-10H26L16 50zm36-21h8l1-10z"
        fillRule="evenodd"
      />
      <path d="M63 4h33c10 0 12 7 7 16l-4 7c-3 6-8 9-16 9H72l-1 14H59l2-26h24l5-8H62z" />
    </svg>
  );
}
const num = (n: number) => String(n + 1).padStart(2, "0");
export default function Racing({
  posts,
}: {
  posts: { slug: string; title: string; date: string }[];
}) {
  const [color, setColor] = useState(0),
    [work, select] = useState(0),
    [job, setJob] = useState(0),
    [skill, setSkill] = useState(0),
    [lab, simulate] = useState({ index: 0, run: 0 });
  const menu = useRef<HTMLDialogElement>(null),
    detail = useRef<HTMLDialogElement>(null),
    hero = useRef<HTMLElement>(null);
  const project = projects[work];
  useEffect(() => {
    const el = hero.current!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function scroll() {
      if (!mq.matches)
        el.style.setProperty(
          "--drift",
          Math.min(scrollY, innerHeight) * 0.23 + "px",
        );
    }
    scroll();
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("on");
            observer.unobserve(entry.target);
          }
        }),
      { rootMargin: "0px 0px -4% 0px" },
    );
    document
      .querySelectorAll(".race .reveal")
      .forEach((node) => observer.observe(node));
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  function change(n: number) {
    setColor((n + 3) % 3);
  }
  function inspect(i: number) {
    select(i);
    detail.current?.showModal();
    if (detail.current) detail.current.scrollTop = 0;
  }
  return (
    <div className={"race paint" + color}>
      <header
        id="home"
        ref={hero}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") {
            e.currentTarget.style.setProperty(
              "--dx",
              (e.clientX / innerWidth - 0.5) * 20 + "px",
            );
            e.currentTarget.style.setProperty(
              "--dy",
              (e.clientY / innerHeight - 0.5) * 13 + "px",
            );
          }
        }}
      >
        <div className="photo">
          <div className="visor" />
        </div>
        <div className="navline">
          <a href="#home" aria-label="Ankit Pawar home" className="ap">
            <Mark />
          </a>
          <nav>
            {nav.map(([title, id]) => (
              <a key={id} href={"#" + id}>
                {title}
              </a>
            ))}
          </nav>
          <div className="actions">
            <a href="/Ankit-Pawar.pdf" target="_blank" rel="noreferrer">
              Résumé <ArrowUpRight size={17} />
            </a>
            <button
              onClick={() => menu.current?.showModal()}
              aria-label="Open menu"
            >
              <i />
              <i />
            </button>
          </div>
        </div>
        <div className="entry">
          <div className="micro">
            <span className="slashes" />
            Full Stack Developer
          </div>
          <h1>
            <span>Ankit</span> <span>Pawar</span>
          </h1>
          <a className="mainbtn" href="#grid">
            Explore work <ArrowDown />
          </a>
        </div>
        <div className="telemetry">
          <a href="#grid" className="micro">
            <span className="speed" /> Scroll to explore
          </a>
          <div className="livery">
            <button
              aria-label="Previous helmet design"
              onClick={() => change(color - 1)}
            >
              <ArrowLeft />
            </button>
            <span aria-live="polite" className="micro">
              <em>{num(color)}</em> / 03 &nbsp; {paint[color]}
            </span>
            <button
              aria-label="Next helmet design"
              onClick={() => change(color + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </header>
      <dialog ref={menu} className="pitmenu" aria-label="Navigation">
        <div className="row">
          <Mark />
          <button onClick={() => menu.current?.close()} aria-label="Close menu">
            <X />
          </button>
        </div>
        {[...nav, ["3D World", "world"]].map(([name, id], i) => (
          <a key={id} href={"#" + id} onClick={() => menu.current?.close()}>
            <small className="micro">{num(i)}</small>
            {name}
            <ArrowUpRight />
          </a>
        ))}
        <a href="/Ankit-Pawar.pdf" target="_blank" rel="noreferrer">
          Résumé
          <ArrowUpRight />
        </a>
      </dialog>
      <main>
        <section className="intro reveal">
          <div className="micro">
            <span className="slashes" />
            Gurugram, India
          </div>
          <div>
            <h2>Behind the build</h2>
            <p>
              I’m Ankit, a Principal Software Engineer at OSTTRA. I build
              financial software and tools that help teams turn an idea into a
              working demo.
            </p>
            <a href="#career" className="under">
              My career <ArrowDown />
            </a>
          </div>
        </section>
        <section id="grid" className="reveal">
          <div className="row">
            <h2>Selected work</h2>
            <div className="micro">01 — 06</div>
          </div>
          <div className="lineup">
            {projects.map((p, i) => (
              <button key={p.name} onClick={() => inspect(i)}>
                <small className="micro">{num(i)}</small>
                <strong>{p.name}</strong>
                <span className="micro">{types[i]}</span>
                <ArrowUpRight />
              </button>
            ))}
          </div>
        </section>
        <dialog ref={detail} aria-label="Project case study" className="study">
          <div className="row">
            <div className="micro">
              <span className="slashes" /> {num(work)} / 06 · {types[work]}
            </div>
            <button
              onClick={() => detail.current?.close()}
              aria-label="Close project"
            >
              <X />
            </button>
          </div>
          <div key={work}>
            <h2>{project.name}</h2>
            <b>{project.tech}</b>
            <p>{project.problem}</p>
            <p>{project.role}</p>
            <p>{project.result}</p>
          </div>
          <div className="row">
            {work < 3 ? (
              <a
                className="under"
                href="#lab"
                onClick={() => {
                  simulate({ index: work, run: lab.run + 1 });
                  detail.current?.close();
                }}
              >
                Run simulation <ArrowDown />
              </a>
            ) : (
              <span />
            )}
            <button
              className="under"
              onClick={() => inspect((work + 1) % projects.length)}
            >
              Next project <ArrowRight />
            </button>
          </div>
        </dialog>
        <section id="career" className="reveal">
          <div>
            <div className="micro">
              <span className="slashes" />
              2017 — Today
            </div>
            <h2>Career</h2>
            <a
              className="under"
              href="/Ankit-Pawar.pdf"
              target="_blank"
              rel="noreferrer"
            >
              View résumé <ArrowUpRight />
            </a>
          </div>
          <div>
            {jobs.map(([title, date, description], i) => (
              <div className="job" key={date}>
                <button
                  aria-expanded={job === i}
                  onClick={() => setJob(job === i ? -1 : i)}
                >
                  <span>
                    <small className="micro">{date}</small>
                    <strong>{labels.experience[i]}</strong>
                  </span>
                  {job === i ? <Minus /> : <Plus />}
                </button>
                {job === i && (
                  <div>
                    <b>{title}</b>
                    <p>{description}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
        <section id="stack" className="reveal">
          <h2>My stack</h2>
          <div className="choices">
            {skills.map(([name], i) => (
              <button
                key={name}
                aria-pressed={i === skill}
                onClick={() => setSkill(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <div key={skill}>
            <h3>{skills[skill][1]}</h3>
            <p>{skills[skill][2]}</p>
            <button className="under" onClick={() => inspect(skills[skill][3])}>
              Inside {projects[skills[skill][3]].name}
              <ArrowUpRight />
            </button>
          </div>
        </section>
        <div id="lab" className="portfolio">
          <Playground key={lab.run} initial={lab.index} />
        </div>
        <section id="notes" className="reveal">
          <h2>Writing</h2>
          {posts.map((post) => (
            <Link
              className="article"
              key={post.slug}
              href={"/blog/" + post.slug}
            >
              <small className="micro">{post.date}</small>
              <strong>{post.title}</strong>
              <ArrowUpRight />
            </Link>
          ))}
          <Link className="under" href="/blog">
            All articles <ArrowUpRight />
          </Link>
        </section>
        <a className="worldlink" href="#world">
          <Box />
          <span>Explore my 3D world</span>
          <ArrowUpRight />
        </a>
      </main>
      <footer id="connect">
        <div className="micro">
          <span className="slashes" />
          Contact
        </div>
        <a href="mailto:iamankitpawar@gmail.com" className="end">
          Let’s talk
          <ArrowUpRight />
        </a>
        <div className="row">
          <a href="mailto:iamankitpawar@gmail.com">iamankitpawar@gmail.com</a>
          <a href="https://github.com/ankpaw">GitHub ↗</a>
          <a href="https://www.linkedin.com/in/iamankitpawar/">LinkedIn ↗</a>
          <a href="#home" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
      </footer>
    </div>
  );
}
