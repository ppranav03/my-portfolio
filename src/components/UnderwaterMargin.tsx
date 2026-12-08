"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";


// A list of lines instead of String.raw, because the nose is a backtick (`), which would
// end a template string. In normal strings, "\\" is how you write one backslash.
const shark = [
  "      .",
  "\\_____)\\_____",
  "/--v____ __`<",
  "        )/",
].join("\n");

// Each fish: its ASCII art, where it sits, how far it drifts sideways (+ = right),
// and how far it rises while you scroll the whole white area (parallax).
// "><>" faces right, "<><" faces left, so `swim` matches the way each one points.
// TODO: add more fish, or try a crab "(\/)(;,,;)(\/)" on the sea floor
const fishes = [
  { art: "<o)))><", top: "8%", left: "15%", swim: 12, rise: -120,},
  { art: "><(((o>", top: "45%", left: "5%", swim: 16, rise: -160, accent: true },
  { art: "<o)))><", top: "64%", left: "35%", swim: -14, rise: -90 },
  { art: "><>", top: "80%", left: "60%", swim: 10, rise: -40 },
  // The shark is 13 characters wide, almost the whole 112px column, so it uses a smaller
  // font (small: true) to leave room for its 8px swim without getting cut off.
  // It faces right (tail on the left, nose on the right), so it swims right (+).
  { art: shark, top: "88%", left: "0%", swim: 8, rise: -30, small: true },
];



const bubbles = [
  { char: "o", top: "15%", left: "75%" },
  { char: ".", top: "22%", left: "30%" },
  { char: "O", top: "38%", left: "70%" },
  { char: "o", top: "55%", left: "20%" },
  { char: ".", top: "72%", left: "80%" },
  { char: "o", top: "88%", left: "45%" },
];

// Builds a strand of seaweed that wiggles: ( and ) on alternating lines
function seaweed(height: number) {
  return Array.from({ length: height }, (_, i) => (i % 2 === 0 ? "( " : " )")).join("\n");
}

const seaweeds = [
  { art: seaweed(7), left: "5%" },
  { art: seaweed(10), left: "40%" },
  { art: seaweed(6), left: "75%" },
];

export default function UnderwaterMargin() {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(
    // contextSafe wraps functions that run later (like click handlers), so their tweens get cleaned up too
    (_context, contextSafe) => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1280px) and (prefers-reduced-motion: no-preference)", () => {
        // 1) Scroll parallax: each fish rises by its own amount (read from data-rise)
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: container.current,
            start: "top bottom", // as soon as the white area appears
            end: "bottom top", // until it's fully scrolled past
            scrub: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".fish").forEach((fish) => {
          tl.to(fish, { y: Number(fish.dataset.rise) }, 0);
        });

        // 2) Fish drift back and forth on their own, forever.
        // This moves `x` while the scroll moves `y`. Different properties on the
        // same element are fine; it's the SAME property twice that would fight.
        gsap.utils.toArray<HTMLElement>(".fish").forEach((fish) => {
          gsap.to(fish, {
            x: Number(fish.dataset.swim),
            duration: gsap.utils.random(2, 4), // each fish gets its own pace
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });

        // 3) Bubbles float up and fade out, then start again
        gsap.utils.toArray<HTMLElement>(".bubble").forEach((bubble) => {
          gsap.fromTo(
            bubble,
            { y: 0, autoAlpha: 0.9 },
            {
              y: -140, // float up 140px
              autoAlpha: 0, // fading as they go
              duration: gsap.utils.random(3, 6),
              delay: gsap.utils.random(0, 3), // so they don't all start together
              ease: "none",
              repeat: -1,
            }
          );
        });

        // 4) Seaweed sways, pivoting at its roots
        gsap.utils.toArray<HTMLElement>(".seaweed").forEach((strand) => {
          gsap.fromTo(
            strand,
            { rotation: -5 },
            {
              rotation: 5,
              transformOrigin: "50% 100%", // bottom center = the roots
              duration: gsap.utils.random(2, 3.5),
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            }
          );
        });

        // 5) Feeding: click the water to drop food, and the closest fish swims over to eat it.
        // Each fish is three boxes, so each movement has its own element:
        //   .fish (scroll + drift)  >  .fish-body (swim to food)  >  .fish-art (turn around)
        const box = container.current;
        if (box) {
          // contextSafe: tweens made later (on click) still get cleaned up by useGSAP
          const feed = contextSafe!((e: MouseEvent) => {
            const boxRect = box.getBoundingClientRect();

            // Drop a crumb of food where you clicked. We make it with plain DOM code
            // (not React) because it only lives for a couple of seconds.
            const food = document.createElement("span");
            food.textContent = "*";
            food.className = "absolute text-sm font-bold text-accent";
            food.style.left = `${e.clientX - boxRect.left}px`;
            food.style.top = `${e.clientY - boxRect.top}px`;
            box.appendChild(food);

            // The food sinks a little, then waits to be eaten
            gsap.fromTo(food, { y: -8, autoAlpha: 0 }, { y: 16, autoAlpha: 1, duration: 0.8, ease: "power1.out" });

            // Find the closest fish (straight-line distance between centers)
            const bodies = gsap.utils.toArray<HTMLElement>(".fish-body");
            const center = (el: HTMLElement) => {
              const r = el.getBoundingClientRect();
              return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            };
            const foodX = e.clientX;
            const foodY = e.clientY + 16; // where the food ends up after sinking
            let closest = bodies[0];
            let bestDistance = Infinity;
            bodies.forEach((body) => {
              const c = center(body);
              const distance = Math.hypot(c.x - foodX, c.y - foodY);
              if (distance < bestDistance) {
                bestDistance = distance;
                closest = body;
              }
            });
            if (!closest) return;

            // How far the fish has to go. We add its current offset, in case it's
            // still on its way back from the last snack.
            const c = center(closest);
            const dx = foodX - c.x;
            const dy = foodY - c.y;
            const startX = Number(gsap.getProperty(closest, "x"));
            const startY = Number(gsap.getProperty(closest, "y"));

            // Which way the art points: +1 = right, -1 = left (stored on the outer .fish)
            const facing = Number(closest.parentElement?.dataset.facing ?? 1);
            const art = closest.querySelector(".fish-art");
            // scaleX: -1 mirrors the fish so it faces where it's going
            const faceTowards = (direction: number) => gsap.set(art, { scaleX: Math.sign(direction) === facing ? 1 : -1 });

            const trip = gsap.timeline();
            trip
              .call(() => faceTowards(dx))
              // swim to the food
              .to(closest, { x: startX + dx, y: startY + dy, duration: 0.9, ease: "power2.inOut" })
              // eat it: the food pops and vanishes
              .to(food, { scale: 0, autoAlpha: 0, duration: 0.15, onComplete: () => food.remove() })
              // a little happy wiggle
              .to(closest, { rotation: 8, duration: 0.1, yoyo: true, repeat: 3 })
              // turn around and swim home
              .call(() => faceTowards(-dx), undefined, "+=0.4")
              .to(closest, { x: 0, y: 0, duration: 1.6, ease: "sine.inOut" })
              .call(() => faceTowards(facing));
          });

          box.addEventListener("click", feed);
          // Runs when the media query stops matching, or when the component unmounts
          return () => box.removeEventListener("click", feed);
        }
      });
    },
    { scope: container }
  );

  return (
    // Right margin only, on screens 1280px+ (same as the anchor on the left)
    // motion-safe: = only when the visitor hasn't turned on "reduce motion".
    // Then the column catches clicks (for feeding) and shows a pointer cursor.
    <div
      ref={container}
      className="pointer-events-none absolute inset-y-0 right-8 hidden w-28 overflow-hidden motion-safe:pointer-events-auto motion-safe:cursor-pointer xl:block"
      aria-hidden="true"
      title="Click to feed the fish"
    >
      {fishes.map((fish, i) => (
        <div
          key={i}
          className="fish absolute"
          style={{ top: fish.top, left: fish.left }}
          data-swim={fish.swim}
          data-rise={fish.rise}
          // Art that starts with "<" has its head on the left, so it faces left (-1)
          data-facing={fish.art.trimStart().startsWith("<") ? -1 : 1}
        >
          <div className="fish-body">
            <pre
              className={`fish-art font-bold ${fish.small ? "text-xs" : "text-sm"} ${fish.accent ? "text-accent/70" : "text-hero/50"}`}
            >
              {fish.art}
            </pre>
          </div>
        </div>
      ))}

      {bubbles.map((bubble, i) => (
        <span key={i} className="bubble absolute text-sm text-hero/40" style={{ top: bubble.top, left: bubble.left }}>
          {bubble.char}
        </span>
      ))}

      {/* Seaweed sits on the "sea floor", level with where the anchor lands */}
      {seaweeds.map((strand, i) => (
        <pre
          key={i}
          className="seaweed absolute bottom-16 text-sm font-bold leading-4 text-hero/50"
          style={{ left: strand.left }}
        >
          {strand.art}
        </pre>
      ))}
    </div>
  );
}
