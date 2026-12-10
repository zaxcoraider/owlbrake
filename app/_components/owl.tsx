"use client";
import { useEffect, useRef } from "react";

/** The Owlbrake owl. Its pupils follow the pointer and it blinks now and then.
 *  Both stop when the visitor prefers reduced motion. */
export function Owl({ size = 320, className }: { size?: number; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const pupils = useRef<SVGGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = svg.current?.getBoundingClientRect();
        if (!box || !pupils.current) return;
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height * 0.4);
        const d = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, d / 400) * 38; // how far the pupils move inside the eye
        pupils.current.setAttribute("transform", `translate(${(dx / d) * reach} ${(dy / d) * reach})`);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <svg
      ref={svg}
      className={className}
      width={size}
      height={size * 0.9}
      viewBox="230 240 564 520"
      role="img"
      aria-label="The Owlbrake owl"
    >
      <defs>
        <radialGradient id="owl-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#3FBF9B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#3FBF9B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="512" cy="480" rx="270" ry="235" fill="url(#owl-glow)" />
      <g fill="none" stroke="#3FBF9B" strokeLinecap="round">
        <path d="M312 298 L392 332" strokeWidth="40" />
        <path d="M712 298 L632 332" strokeWidth="40" />
        <circle cx="392" cy="452" r="118" strokeWidth="44" />
        <circle cx="632" cy="452" r="118" strokeWidth="44" />
      </g>
      <g className="owl-blink">
        <g ref={pupils}>
          <circle cx="392" cy="452" r="34" fill="#E9E7E2" />
          <circle cx="632" cy="452" r="34" fill="#E9E7E2" />
        </g>
      </g>
      <path d="M482 560 L542 560 L512 618 Z" fill="#E8A33D" />
      <rect x="316" y="688" width="392" height="48" rx="24" fill="#E8A33D" />
    </svg>
  );
}
