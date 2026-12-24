"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Play,
  X,
  Menu,
  Plus,
  Check,
  Copy,
  ChevronDown,
} from "lucide-react";
import { Logo, Mascot } from "./brand";
import PixelReveal from "./PixelReveal";
import { looks } from "./directions";
import "./site.css";
const films = [
  ["twelve-a-second", "Twelve a Second", "0:14"],
  ["six-ways", "Launch It", "1:26"],
  ["this-one-does-not-whisper", "This One Does Not Whisper", "0:13"],
  ["once-upon-a-launch", "Once Upon a Launch", "0:14"],
  ["pull-one-thread", "Pull One Thread", "0:09"],
];
const nav = (
  <>
    <a href="#work">Work</a>
    <a href="#process">How it works</a>
    <a href="#developers">Developers</a>
  </>
);
function Art() {
  const [jump, hop] = useState(false);
  return (
    <button
      className={"art " + (jump ? "jump" : "")}
      aria-label="Make Chumps bounce"
      onClick={() => {
        hop(true);
        setTimeout(() => hop(false), 640);
      }}
    >
      <svg aria-hidden="true" className="sky" viewBox="0 0 600 460">
        <defs>
          <g id="star">
            <path d="M-3 -15H3V-7H7V-3H15V3H7V7H3V15H-3V7H-7V3H-15V-3H-7V-7H-3Z" />
          </g>
          <g id="cube">
            <path fill="#3654df" d="M0 0H21V4H25V25H4V21H0Z" />
            <path fill="#7894ff" d="M0 0H21V21H0Z" />
            <path fill="#bbcdff" d="M0 0H21V4H4V21H0Z" />
          </g>
        </defs>
        <ellipse
          cx="302"
          cy="237"
          rx="276"
          ry="94"
          transform="rotate(-23 302 237)"
          fill="none"
          stroke="#91a6ef"
          strokeWidth="1.7"
          strokeDasharray="6 7"
        />
        <g fill="#182450">
          <use href="#star" transform="translate(167 76) scale(.8)" />
          <use href="#star" transform="translate(510 249)" />
          <use href="#star" transform="translate(109 379) scale(.65)" />
        </g>
        <g fill="#516afa">
          <use href="#star" transform="translate(34 245) scale(.6)" />
          <use href="#star" transform="translate(410 37) scale(.67)" />
          <use href="#star" transform="translate(317 406) scale(.6)" />
        </g>
        <use
          href="#cube"
          transform="translate(101 278) rotate(14) scale(.82)"
        />
        <use
          href="#cube"
          transform="translate(543 176) rotate(17) scale(1.22)"
        />
        <use
          href="#cube"
          transform="translate(179 409) rotate(-12) scale(.77)"
        />
        <path
          fill="#9bb1ff"
          d="M71 113h11v11H71zM457 129h11v11h-11zM542 324h12v12h-12zM54 366h9v9h-9zM230 46h8v8h-8zM351 375h10v10h-10z"
        />
        <g transform="translate(31 143) rotate(-12)">
          <path
            fill="#142052"
            d="M0 0H16V6H28V12H40V18H51V24H62V42H51V48H40V54H28V60H16V66H0Z"
          />
          <path
            fill="#5372ff"
            d="M6 6H15V12H26V18H38V24H49V30H56V36H48V42H36V48H25V54H13V60H6Z"
          />
          <path fill="#a3bcff" d="M6 6H15V12H25V18H12V48H6Z" />
        </g>
        <g transform="translate(482 52) rotate(12)">
          <path
            fill="#132154"
            d="M15 14H31V10H47V6H63V2H76V61H70V67H52V61H46V49H52V44H64V27H50V31H34V35H27V74H21V80H4V74H-2V62H4V56H15Z"
          />
          <path
            fill="#5372ff"
            d="M21 19H37V15H53V11H70V20H54V24H38V28H21ZM4 63H20V73H4ZM53 51H69V60H53Z"
          />
        </g>
      </svg>
      <div className="float">
        <Mascot />
      </div>
      <svg aria-hidden="true" viewBox="0 0 100 110" className="pointer">
        <path
          fill="#12204a"
          d="M7 0h8v7h9v7h9v7h9v7h9v7h9v7h9v7h9v7h9v12H61v10h6v12h6v13H61v6H46V98h-6V86h-6V75h-6v7h-7v7h-7v7H7Z"
        />
        <path
          fill="white"
          d="M14 14h8v7h9v7h9v7h9v7h9v7h9v7h9v5H50v9h5v11h6v11h5v6H52v-4h-6V82h-6V70h-6v-9h-6v8h-7v8h-7Z"
        />
      </svg>
    </button>
  );
}
function Work() {
  const [start, shift] = useState(0),
    [playing, play] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    video = useRef<HTMLVideoElement>(null);
  return (
    <section className="wrap work" id="work">
      <div className="row sectionhead">
        <h2>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 6h6V4h8V2h8V0h7v7h-6v2h-8v2H7v2H0Zm0 9h31v15H0Z"
            />
            <path
              fill="white"
              d="M4 18h5v3H4zm9 0h5v3h-5zm9 0h5v3h-5zM6 6h4v2h2v3H8V9H6zm10-3h4v2h2v3h-4V6h-2z"
            />
          </svg>
          Selected work
        </h2>
        <div className="row">
          <button
            aria-label="Previous work"
            onClick={() => shift((start + 4) % 5)}
          >
            <ArrowLeft />
          </button>
          <button aria-label="Next work" onClick={() => shift((start + 1) % 5)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="reel">
        {[0, 1, 2].map((n) => {
          const i = (start + n) % films.length,
            [file, title, time] = films[i];
          return (
            <button
              key={file}
              className="film"
              onClick={() => {
                play(i);
                dialog.current?.showModal();
                if (video.current) {
                  video.current.src = `/${file}.mp4`;
                  video.current.play().catch(() => {});
                }
              }}
            >
              <div>
                <img src={`/${file}.jpg`} alt="" />
                <span>
                  <Play fill="white" />
                </span>
                <time>{time}</time>
              </div>
              {title}
            </button>
          );
        })}
      </div>
      <dialog
        ref={dialog}
        onClose={() => video.current?.pause()}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className="row">
            {films[playing][1]}
            <button
              aria-label="Close video"
              className="icon"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <video controls playsInline ref={video} preload="none" />
        </div>
      </dialog>
    </section>
  );
}
function Directions() {
  const [i, set] = useState(2);
  return (
    <section className="directions">
      <div className="wrap">
        <h2>Creative directions</h2>
        <div className="look">
          <PixelReveal
            src={`/${i}.jpg`}
            alt={looks[i][0] + " from Launch It"}
          />
          <div
            className="choices"
            onKeyDown={(e) => {
              if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                const n = (i + (e.key === "ArrowDown" ? 1 : 5)) % 6;
                set(n);
                e.currentTarget.querySelectorAll("button")[n].focus();
              }
            }}
          >
            {looks.slice(0, 6).map(([name, , description], j) => (
              <button key={name} aria-pressed={i === j} onClick={() => set(j)}>
                {name}
                {i === j ? <Check /> : <Plus />}
                {i === j && <p>{description}</p>}
              </button>
            ))}
          </div>
        </div>
        <div className="custom">
          <div>
            <h3>Bring your own direction.</h3>
            <p>
              Choose Custom, add a screenshot or website, and describe how it
              should move.
            </p>
          </div>
          <a className="btn outline" href="/studio?style=6">
            Try custom
          </a>
        </div>
      </div>
    </section>
  );
}
const steps = [
  [
    "Brief",
    "Describe the product, your audience and what you want them to remember.",
  ],
  [
    "Direction",
    "Choose a look or describe your own. Attach a website or screenshot for context.",
  ],
  [
    "Storyboard",
    "Review the shots, edit the copy and adjust the beats before rendering.",
  ],
  [
    "Production",
    "Run pre-flight checks, then render the scenes with motion, typography and sound.",
  ],
  ["Export", "Download a widescreen or vertical cut for your launch."],
];
const commands = [
  [
    "CLI",
    "pnpm mgs check examples/tallyport\npnpm mgs render examples/tallyport",
  ],
  ["MCP", "node apps/cli/src/main.ts mcp"],
  [
    "REST API",
    "pnpm mgs serve\n# In another terminal\ncurl http://127.0.0.1:5110/v1",
  ],
];
function Developers() {
  const [i, set] = useState(0),
    [done, copied] = useState(false);
  return (
    <section className="wrap dev" id="developers">
      <div>
        <h2>For developers</h2>
        <p>
          Run the same production commands from your terminal, an MCP client or
          a local REST service.
        </p>
        <a
          href="https://github.com/ParthVarekar/Motion_Graphics#for-ai-agents"
          className="row"
        >
          Read the docs <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="terminal">
        <div className="row">
          {commands.map(([name], j) => (
            <button
              key={name}
              aria-pressed={i === j}
              onClick={() => {
                set(j);
                copied(false);
              }}
            >
              {name}
            </button>
          ))}
          <button
            aria-label="Copy command"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(commands[i][1]);
                copied(true);
                setTimeout(() => copied(false), 1700);
              } catch {
                window.prompt("Copy command", commands[i][1]);
              }
            }}
          >
            {done ? <Check /> : <Copy />}
          </button>
        </div>
        <code>{commands[i][1]}</code>
      </div>
    </section>
  );
}
export default function Home() {
  const [menu, toggle] = useState(false);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches
    )
      return;
    let dispose = () => {};
    let live = true;
    import("lenis").then(({ default: Lenis }) => {
      if (live) {
        const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.16 });
        dispose = () => lenis.destroy();
      }
    });
    return () => {
      live = false;
      dispose();
    };
  }, []);
  return (
    <div
      className="site"
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="cover">
        <header className="wrap">
          <Logo />
          <nav className={menu ? "show" : ""} onClick={() => toggle(false)}>
            {nav}
          </nav>
          <a href="/studio" className="btn dark">
            Open studio <ArrowUpRight />
          </a>
          <button
            className="hamburger"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div className="hero wrap">
          <div className="intro">
            <h1>
              Your story.
              <br />
              <span>In motion.</span>
            </h1>
            <p>
              Create launch films, product explainers and motion graphics with
              directed visuals, kinetic type and sound.
            </p>
            <div className="row">
              <a href="/studio" className="btn">
                Create a video <ArrowRight />
              </a>
              <a href="#work" className="btn outline">
                <Play fill="currentColor" />
                Watch the work
              </a>
            </div>
          </div>
          <Art />
        </div>
      </div>
      <Work />
      <Directions />
      <section id="process" className="wrap process">
        <h2>How it works</h2>
        <div className="steps">
          {steps.map(([name, body], i) => (
            <div key={name}>
              <small>0{i + 1}</small>
              <h3>{name}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
        <div className="cases">
          <img
            src="/once-upon-a-launch.jpg"
            alt="Launch film in miniature"
            loading="lazy"
          />
          <div>
            <h2>What people create</h2>
            {[
              [
                "Product launches",
                "SaaS launch films, Product Hunt videos and social launch content.",
              ],
              [
                "Product updates",
                "Feature announcements, changelogs and product explainers.",
              ],
              ["Storefronts", "Website hero loops and App Store previews."],
            ].map(([name, body], i) => (
              <details key={name} name="cases" open={!i}>
                <summary>
                  {name}
                  <ChevronDown size={20} />
                </summary>
                <p>{body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Developers />
      <footer>
        <div className="wrap">
          <div className="closing">
            <div>
              <h2>Let’s make it move.</h2>
              <a className="btn" href="/studio">
                Create a video <ArrowRight />
              </a>
            </div>
            <div>
              <Mascot />
            </div>
          </div>
          <div className="bottom">
            <Logo />
            {nav}
            <small>© 2026 Chumps Motion Lab</small>
          </div>
        </div>
      </footer>
    </div>
  );
}
