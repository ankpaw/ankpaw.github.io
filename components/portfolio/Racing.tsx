import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  ArrowRight,
  Mountain,
  MapPin,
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
import Outside from "./Outside";

const nav = [
  ["Work", "grid"],
  ["Career", "career"],
  ["Playground", "lab"],
  ["Outside", "outside"],
  ["Contact", "connect"],
];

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
    <span className="summit">
      <Mountain size={35} /> AP
    </span>
  );
}
const num = (n: number) => String(n + 1).padStart(2, "0");
export default function Racing({
  posts,
}: {
  posts: { slug: string; title: string; date: string }[];
}) {
  const [work, select] = useState(0),
    [job, setJob] = useState(0),
    [skill, setSkill] = useState(0),
    [lab, simulate] = useState({ index: 0, run: 0 });
  const menu = useRef<HTMLDialogElement>(null),
    detail = useRef<HTMLDialogElement>(null),
    hero = useRef<HTMLElement>(null);
  const project = projects[work];
  useEffect(() => {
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

    const head = hero.current!,
      root = head.parentElement!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function scroll() {
      head.style.setProperty(
        "--sky",
        reduced.matches ? "0px" : Math.min(scrollY, innerHeight) * 0.16 + "px",
      );
      root.style.setProperty(
        "--progress",
        String(
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      observer.disconnect();
    };
  }, []);
  function inspect(i: number) {
    select(i);
    detail.current?.showModal();
    if (detail.current) detail.current.scrollTop = 0;
  }
  return (
    <div className="race routes">
      <header id="home" ref={hero}>
        <div className="horizon" aria-hidden="true" />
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
          <a href="#outside" className="micro">
            <Mountain size={20} />
            Beyond the screen <ArrowDown size={15} />
          </a>
          <span className="micro">
            <MapPin size={16} />
            Gurugram, India
          </span>
        </div>
      </header>
      <dialog ref={menu} className="pitmenu" aria-label="Navigation">
        <div className="row">
          <Mark />
          <button onClick={() => menu.current?.close()} aria-label="Close menu">
            <X />
          </button>
        </div>
        {[...nav, ["Writing", "notes"], ["3D World", "world"]].map(
          ([name, id], i) => (
            <a key={id} href={"#" + id} onClick={() => menu.current?.close()}>
              <small className="micro">{num(i)}</small>
              {name}
              <ArrowUpRight />
            </a>
          ),
        )}
        <a href="/Ankit-Pawar.pdf" target="_blank" rel="noreferrer">
          Résumé
          <ArrowUpRight />
        </a>
      </dialog>
      <main>
        <section className="intro reveal">
          <div className="micro">
            <span className="slashes" />
            01 / At work
          </div>
          <div>
            <h2>From UI to API</h2>
            <p>
              I’m a Principal Software Engineer at OSTTRA. I work across the
              stack, from the APIs that move financial data to the screens where
              people check it. At HUB, I also built a tool that lets sales teams
              create demo apps in plain English.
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
        <Outside />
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
