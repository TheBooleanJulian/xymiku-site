"use client";

import { useReducedMotion } from "framer-motion";

type Particle = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  signal: boolean;
};

// Deterministic so the server-rendered markup matches the client's first
// render (no Math.random / effect-driven state, no hydration mismatch).
const PARTICLES: Particle[] = Array.from({ length: 50 }, (_, i) => {
  const rand = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: rand(1) * 100,
    size: 1 + rand(2) * 2,
    duration: 10 + rand(3) * 10,
    delay: rand(4) * 12,
    signal: rand(5) > 0.75,
  };
});

/** Slow rising cyan/signal motes drifting up the page, styled after MIKU-19's bg-particles field. */
export function AmbientParticles() {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full opacity-0"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            bottom: "-10px",
            background: p.signal ? "var(--color-signal)" : "var(--color-cyan)",
            boxShadow: p.signal
              ? "0 0 6px var(--color-signal)"
              : "0 0 6px var(--color-cyan)",
            animation: `ambient-rise ${p.duration}s linear ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
