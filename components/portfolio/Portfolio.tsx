"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect, type PointerEvent } from "react";
import { projects, flows } from "./data";
import Arcade from "./arcade/Arcade";
import Playground from "./Playground";
import { mountComputer } from "./computer";
import "./portfolio.css";
import World from "./world/World";
import Racing from "./Racing";

const commands = [
  ["Work", "#work"],
  ["Playground", "#playground"],
  ["Experience", "#experience"],
  ["Writing", "#writing"],
  ["Contact", "#contact"],
  ["Resume", "/Ankit-Pawar.pdf"],
  ["About", "/about"],
  ["Blog", "/blog"],
  ["GitHub", "https://github.com/ankpaw"],
  ["LinkedIn", "https://www.linkedin.com/in/iamankitpawar/"],
  ["Email Ankit", "mailto:iamankitpawar@gmail.com"],
];
function Terminal({ close }: { close: () => void }) {
  const [query, filter] = useState("");
  const [active, highlight] = useState(0);
  const matches = commands.filter(([label]) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const results = useRef<HTMLDivElement>(null);
  return (
    <>
      <small>ankpaw@portfolio ~ $</small>
      <h2 id="title">Terminal</h2>
      <input
        autoFocus
        aria-label="Find a command"
        placeholder="Type a command…"
        value={query}
        onChange={(e) => {
          filter(e.target.value);
          highlight(0);
        }}
        onKeyDown={(e) => {
          if (!matches.length) return;
          const links = results.current?.querySelectorAll("a");
          if (e.key === "Enter") links?.[active]?.click();
          if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            const i =
              (active + (e.key === "ArrowUp" ? -1 : 1) + matches.length) %
              matches.length;
            highlight(i);
            links?.[i]?.scrollIntoView({ block: "nearest" });
          }
        }}
      />
      <div ref={results}>
        {matches.length
          ? matches.map(([label, url], i) => (
              <a
                className={i === active ? "active" : ""}
                key={url}
                href={url}
                onClick={close}
              >
                &gt; {label}
              </a>
            ))
          : "No matches. Try work or email."}
      </div>
      <p>↑ ↓ Navigate · Enter Go · Esc Close</p>
    </>
  );
}
function resetTilt(e: PointerEvent<HTMLButtonElement>) {
  for (const v of ["--rx", "--ry", "--mx", "--my"])
    e.currentTarget.style.removeProperty(v);
}
type Props = { posts: { slug: string; title: string; date: string }[] };
export default function Portfolio({ posts }: Props) {
  const [mode, change] = useState("race");
  useEffect(() => {
    const hash = () =>
      change(
        [
          "#classic",
          "#work",
          "#experience",
          "#writing",
          "#playground",
          "#contact",
          "#top",
        ].includes(location.hash)
          ? "classic"
          : location.hash === "#world"
            ? "world"
            : "race",
      );
    const frame = requestAnimationFrame(hash);
    window.addEventListener("hashchange", hash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", hash);
    };
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const anchor = document.getElementById(location.hash.slice(1));
      if (anchor) anchor.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [mode]);
  return mode === "classic" ? (
    <Classic posts={posts} />
  ) : mode === "world" ? (
    <World posts={posts} />
  ) : (
    <Racing posts={posts} />
  );
}
function Classic({
  posts,
}: {
  posts: { slug: string; title: string; date: string }[];
}) {
  const [playRequest, requestLevel] = useState<number | null>(null);
  const [computer, showComputer] = useState(false);
  const [still, pause] = useState(true),
    [menu, setMenu] = useState(false),
    [clock, tick] = useState("--:--"),
    [shortcut, key] = useState("⌘ K");
  const [copied, confirmCopy] = useState(false),
    [selected, choose] = useState<number | null>(null);
  const [selection, setSelection] = useState({ index: 0, key: 0 });
  const canvas = useRef<HTMLCanvasElement>(null),
    modal = useRef<HTMLDialogElement>(null);
  const project = selected === null ? null : projects[selected];
  function open(i: number) {
    choose(i);
  }
  function close() {
    modal.current?.close();
    choose(null);
  }
  useEffect(() => {
    const el = modal.current;
    if (selected !== null && el) {
      if (!el.open) el.showModal();
      el.scrollTop = 0;
      el.querySelector("input")?.focus();
    }
  }, [selected]);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => pause(preference.matches);
    const update = () =>
      tick(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    function keyboard(e: KeyboardEvent) {
      if (document.querySelector(".game[open]")) return;
      if (e.key === "Escape") setMenu(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (modal.current?.open) close();
        else open(-1);
      }
    }
    const id = requestAnimationFrame(() => {
      try {
        pause(
          localStorage.motion
            ? localStorage.motion === "off"
            : preference.matches,
        );
      } catch {
        change();
      }
      if (!/Mac|iPad|iPhone/.test(navigator.platform)) key("Ctrl K");
      update();
    });
    const timer = setInterval(update, 15000);
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("arrive");
            observer.unobserve(target);
          }
        }),
      { threshold: 0.07 },
    );
    document
      .querySelectorAll(
        ".portfolio section h2,.portfolio .card,.portfolio details,.portfolio .post",
      )
      .forEach((el) => observer.observe(el));
    preference.addEventListener("change", change);
    document.addEventListener("keydown", keyboard);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(id);
      observer.disconnect();
      preference.removeEventListener("change", change);
      document.removeEventListener("keydown", keyboard);
    };
  }, []);
  useEffect(() => {
    if (canvas.current) return mountComputer(canvas.current, still);
  }, [still, computer]);
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => confirmCopy(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);
  function toggleMotion() {
    pause(!still);
    try {
      localStorage.motion = still ? "on" : "off";
    } catch {}
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText("iamankitpawar@gmail.com");
      confirmCopy(true);
    } catch {
      prompt("Copy email", "iamankitpawar@gmail.com");
    }
  }
  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (still || e.pointerType === "touch") return;
    const el = e.currentTarget,
      b = el.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 2 - 1,
      y = ((e.clientY - b.top) / b.height) * 2 - 1;
    el.style.setProperty("--rx", -8 * y + "deg");
    el.style.setProperty("--ry", 9 * x + "deg");
    el.style.setProperty("--mx", (x + 1) * 50 + "%");
    el.style.setProperty("--my", (y + 1) * 50 + "%");
  }
  return (
    <div id="top" className={still ? "portfolio still" : "portfolio"}>
      <svg
        style={{ position: "absolute", width: 0, height: 0 }}
        aria-hidden="true"
      >
        <defs>
          <symbol id="up" viewBox="0 0 24 24">
            <path d="M5 19 19 5M5 5h14v14" />
          </symbol>
          <symbol id="down" viewBox="0 0 24 24">
            <path d="M12 3v18M5 14l7 7 7-7" />
          </symbol>
          <symbol id="mail" viewBox="0 0 24 24">
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="m3 6 9 7 9-7" />
          </symbol>
        </defs>
      </svg>
      <header>
        <div className="wrap bar">
          <a className="brand" href="#world" title="Return to the village">
            <Image height={30} src="/portfolio/mark.svg" width="45" alt="" />
            Ankit Pawar
          </a>
          <nav
            id="nav"
            className={menu ? "show" : ""}
            onClick={() => setMenu(false)}
          >
            <a href="#world">Village</a>
            <a href="#work">Work</a>
            <a href="#playground">Playground</a>
            <a href="#experience">Experience</a>
            <a href="#writing">Writing</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="btn resume" href="/Ankit-Pawar.pdf" target="_blank">
            Resume{" "}
            <svg>
              <use href="#up" />
            </svg>
          </a>
          <button
            id="menu"
            aria-label="Menu"
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
            aria-controls="nav"
          >
            {menu ? "×" : "☰"}
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <div className="intro">
            <div className="mono status">
              <i></i>Principal Software Engineer at OSTTRA
            </div>
            <h1>
              Ankit Pawar<span>.</span>
            </h1>
            <h2>Full Stack Developer</h2>
            <p>
              I build financial software and AI tools. My work spans React
              interfaces, APIs in C# and Java, data pipelines, and deployments
              on Azure.
            </p>
            <div className="actions">
              <a className="btn primary" href="#contact">
                Get in touch{" "}
                <svg>
                  <use href="#up" />
                </svg>
              </a>
              <a className="btn" href="#playground">
                Playground{" "}
                <svg>
                  <use href="#down" />
                </svg>
              </a>
            </div>
            <div className="social">
              <a aria-label="GitHub" href="https://github.com/ankpaw">
                <svg viewBox="0 0 24 24">
                  <path d="M9 22v-4c-4 1-4-2-6-3m12 7v-4a4 4 0 0 0-1-2c4-.5 7-2 7-7 0-1.5-.6-3-1.8-4 .3-1 .3-2 0-3-1.5 0-3 .8-4 1.5a14 14 0 0 0-6.4 0C7.6 2.7 6 2 4.7 2c-.4 1-.4 2 0 3A6 6 0 0 0 3 9c0 5 3 6.5 7 7a3 3 0 0 0-1 2" />
                </svg>
              </a>
              <a
                aria-label="LinkedIn"
                href="https://www.linkedin.com/in/iamankitpawar/"
              >
                <svg viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="3" />
                  <path
                    d="M7 10v7m0-11v.5M11 17v-7m0 3c0-4 6-5 6 0v4"
                    strokeWidth="2.2"
                  />
                </svg>
              </a>
              <a aria-label="Email Ankit" href="mailto:iamankitpawar@gmail.com">
                <svg>
                  <use href="#mail" />
                </svg>
              </a>
            </div>
          </div>
          <div className="machine" id="arcade">
            {computer ? (
              <>
                <button
                  className="art"
                  id="launch"
                  onClick={() => open(-1)}
                  aria-label="Open portfolio terminal"
                >
                  <Image
                    width={600}
                    height={540}
                    src="/portfolio/computer.svg"
                    alt=""
                  />
                  <canvas
                    ref={canvas}
                    id="scene"
                    width="1200"
                    height="1080"
                    hidden
                    aria-hidden="true"
                  ></canvas>
                  <small>
                    Open terminal <kbd>{shortcut}</kbd>
                  </small>
                </button>
                <button className="switch" onClick={() => showComputer(false)}>
                  ← Back to Packet Quest
                </button>
              </>
            ) : (
              <Arcade
                still={still}
                terminal={() => showComputer(true)}
                study={open}
                request={playRequest}
                dismiss={() => requestLevel(null)}
              />
            )}
          </div>
        </div>
        <section id="work">
          <h2>
            Selected work<span>.</span>
          </h2>
          <div className="cards">
            {projects.map((p, i) => (
              <button
                key={p.name}
                className="card"
                onClick={() => open(i)}
                onPointerMove={tilt}
                onPointerLeave={resetTilt}
              >
                <Image
                  src={"/portfolio/" + i + ".svg"}
                  width={360}
                  height={195}
                  alt=""
                  style={{
                    backgroundColor: ["#e2edff", "#eee8ff", "#dcf5f1"][i % 3],
                  }}
                />
                <div>
                  <h3>
                    {p.name}
                    <span>↗</span>
                  </h3>
                  <p>{p.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
        <Playground key={selection.key} initial={selection.index} />
        <section id="experience">
          <h2>
            Experience<span>.</span>
          </h2>
          <details open>
            <summary>
              OSTTRA <small>Nov 2026 — Present</small>
            </summary>
            <b>Principal Software Engineer</b>
            <p>
              Based in Gurugram, India. I work across the stack, with a focus on
              financial software, application architecture and AI tooling.
            </p>
          </details>
          <details open>
            <summary>
              HUB <small>Aug 2022 — Nov 2026</small>
            </summary>
            <b>Lead Software Engineer · Dec 2024 – Nov 2026</b>
            <br />
            <b>Senior Software Engineer · Aug 2022 – Dec 2024</b>
            <p>
              I joined as HUB’s first frontend engineer. I led six engineers on
              Trade Connect, optimized PostgreSQL queries and managed container
              deployments. I also built reporting and NAV oversight workflows
              and AI tools for generating demo apps.
            </p>
          </details>
          <details>
            <summary>
              Syfe <small>Mar — Jul 2022</small>
            </summary>
            <b>Software Development Engineer II</b>
            <p>
              I cut page load time on the Ruby on Rails marketing site by 30%
              and sped up Jenkins builds with npm caching.
            </p>
          </details>
          <details>
            <summary>
              Meddo Health <small>Nov 2020 — Feb 2022</small>
            </summary>
            <b>Frontend Team Lead · Jul 2021 – Feb 2022</b>
            <br />
            <b>Senior Software Developer · Nov 2020 – Jul 2021</b>
            <p>
              I led the move to Next.js and helped launch a COVID care service
              that expanded to Bengaluru and Mumbai.
            </p>
          </details>
          <details>
            <summary>
              MAQ Software <small>Apr 2018 — Oct 2020</small>
            </summary>
            <b>Software Engineer</b>
            <p>
              I built reporting and service delivery tools for Microsoft,
              connecting AngularJS and React interfaces to REST APIs and SQL
              backends.
            </p>
          </details>
          <details>
            <summary>
              HackerEarth <small>Feb 2017 — May 2018</small>
            </summary>
            <b>Campus Ambassador</b>
            <p>
              I got my start in competitive programming and helped bring the
              programming community to campus.
            </p>
          </details>
          <Link href="/experience">Full experience →</Link>
        </section>
        <section id="writing">
          <h2>
            Writing<span>.</span>
          </h2>
          {posts.map((post) => (
            <Link className="post" href={"/blog/" + post.slug} key={post.slug}>
              <small>{post.date}</small>
              {post.title}
              <svg>
                <use href="#up" />
              </svg>
            </Link>
          ))}
          <Link href="/blog">All articles →</Link>
        </section>
        <section id="contact">
          <div className="mono">
            Gurugram, India · <time>{clock}</time> IST
          </div>
          <h2>
            Get in touch<span>.</span>
          </h2>
          <a href="mailto:iamankitpawar@gmail.com">
            iamankitpawar@gmail.com{" "}
            <svg>
              <use href="#up" />
            </svg>
          </a>{" "}
          <button id="copy" onClick={copy}>
            {copied ? "Copied!" : "Copy email"}
          </button>
          <Link href="/contact">Open contact form →</Link>
        </section>
        <footer>
          © 2026 Ankit Pawar{" "}
          <button id="motion" onClick={toggleMotion}>
            {still ? "Enable motion" : "Pause motion"}
          </button>{" "}
          <a href="#top">Back to top ↑</a>
        </footer>
      </main>
      <dialog
        id="modal"
        aria-labelledby="title"
        ref={modal}
        onClose={() => choose(null)}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const b = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close();
        }}
      >
        <button id="close" aria-label="Close" onClick={close}>
          ×
        </button>
        {selected === -1 ? (
          <Terminal close={close} />
        ) : project && selected !== null ? (
          <>
            <small>{project.tech}</small>
            <h2 id="title">{project.name}</h2>
            <p>{project.problem}</p>
            <h3>My role</h3>
            <p>{project.role}</p>
            <h3>Outcome</h3>
            <p>{project.result}</p>
            {selected < flows.length && (
              <a
                id="explore"
                href="#playground"
                onClick={() => {
                  close();
                  setSelection((prev) => ({
                    index: selected,
                    key: prev.key + 1,
                  }));
                }}
              >
                Explore this architecture ↓
              </a>
            )}
            <button
              className="btn gameLink"
              onClick={() => {
                close();
                showComputer(false);
                requestLevel(selected);
              }}
            >
              Play level {selected + 1} · {projects[selected].name} →
            </button>
            <button
              className="btn primary"
              onClick={() => open((selected + 1) % projects.length)}
            >
              Next · {projects[(selected + 1) % projects.length].name} →
            </button>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
