"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  boxFaces,
  facePanel,
  project,
  toPoints,
  type Box,
  type Point,
} from "@/lib/building-map";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import css from "./MeterModels.module.css";

// Same drawing language as the landlord's 3D house map (BuildingScene): plain SVG, one light, three tones a box.
// Flat artwork is laid on a plane with a matrix; inside it 60 units are one unit of the scene.

const onFront = (x: number, y: number, z: number) =>
  `matrix(0.866 0.5 0 1 ${project(x, y, z).join(" ")})`;
const onTop = (x: number, y: number, z: number) =>
  `matrix(0.866 0.5 -0.866 0.5 ${project(x, y, z).join(" ")})`;

const line = (...points: [number, number, number][]) =>
  points
    .map(([x, y, z], index) => `${index ? "L" : "M"}${project(x, y, z).join(" ")}`)
    .join("");

type Axis = "x" | "y" | "z";

/** Points of a circle standing across an axis, at one depth along it. */
function ring(
  axis: Axis,
  [a, b]: Point,
  radius: number,
  depth: number,
  { from = 0, to = 2 * Math.PI, steps = 48 } = {},
): Point[] {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const angle = from + ((to - from) * index) / steps;
    const u = a + radius * Math.cos(angle);
    const v = b + radius * Math.sin(angle);
    if (axis === "x") return project(depth, u, v);
    return axis === "y" ? project(u, depth, v) : project(u, v, depth);
  });
}

/** Outline around a few shapes. Two circles make a bar or a cone, more make a rounded body. */
function hull(...shapes: Point[][]) {
  const points = shapes.flat().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (list: Point[]) => {
    const outline: Point[] = [];
    for (const p of list) {
      while (outline.length > 1) {
        const [o, q] = [outline[outline.length - 2], outline[outline.length - 1]];
        if ((q[0] - o[0]) * (p[1] - o[1]) - (q[1] - o[1]) * (p[0] - o[0]) > 0) break;
        outline.pop();
      }
      outline.push(p);
    }
    return outline.slice(0, -1);
  };
  return toPoints([...half(points), ...half([...points].reverse())]);
}

const NAVY = { top: "#4a86cf", front: "#1f5596", side: "#123b70" };
const WHITE = { top: "#ffffff", front: "#f3f7fc", side: "#d5e0ec" };

function Block({ box, paint }: { box: Box; paint: typeof NAVY }) {
  const faces = boxFaces(box);
  return (
    <g stroke="#fff" strokeWidth={1.4} strokeLinejoin="round">
      <polygon points={toPoints(faces.front)} fill={paint.front} />
      <polygon points={toPoints(faces.side)} fill={paint.side} />
      <polygon points={toPoints(faces.top)} fill={paint.top} />
    </g>
  );
}

function Shadow({ id, points }: { id: string; points: Point[] }) {
  return (
    <polygon
      points={toPoints(points)}
      fill="#334155"
      opacity={0.22}
      filter={`url(#${id}-blur)`}
    />
  );
}

/** Number drums of a meter. A changed digit rolls up into place. */
function Drums({ id, value, size }: { id: string; value: number; size: number }) {
  const height = size * 1.4;
  const digits = String(value).padStart(5, "0").split("");
  return (
    <g transform={`translate(${(-digits.length * size) / 2} ${-height / 2})`}>
      <rect
        x={-3}
        y={-3}
        width={digits.length * size + 6}
        height={height + 6}
        rx={3}
        fill="#0f172a"
      />
      <clipPath id={`${id}-drums`}>
        <rect width={digits.length * size} height={height} />
      </clipPath>
      <g clipPath={`url(#${id}-drums)`}>
        {digits.map((digit, index) => (
          <g key={index} transform={`translate(${index * size} 0)`}>
            <rect x={0.75} width={size - 1.5} height={height} rx={1.5} fill="#334155" />
            <text
              key={digit}
              x={size / 2}
              y={height * 0.76}
              textAnchor="middle"
              fontSize={size * 1.05}
              fontWeight={700}
              fill="#fff"
              className={css.roll}
            >
              {digit}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}

/** HeyRoom's reader from its back: the camera on the other side looks into the funnel. */
function Reader({ box, back }: { box: Box; back: "front" | "top" }) {
  const width = (box.x1 - box.x0) * 60;
  const height = (back === "front" ? box.z1 - box.z0 : box.y1 - box.y0) * 60;
  const [ax, ay] = project(box.x1 - 0.12, box.y0 + 0.12, box.z1);
  return (
    <g>
      <path d={`M${ax} ${ay}v-24`} stroke="#0b2545" strokeWidth={4} strokeLinecap="round" />
      <Block box={box} paint={NAVY} />
      <g
        transform={
          back === "front" ? onFront(box.x0, box.y1, box.z1) : onTop(box.x0, box.y0, box.z1)
        }
      >
        <rect y={height - 7} width={width} height={7} fill="#e88022" />
        <path
          d={`M${width / 2 - 13} ${height / 2 + 1}l13 -11 13 11`}
          fill="none"
          stroke="#fff"
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={width - 10} cy={10} r={3.4} fill="#5eead4" className={css.blink} />
      </g>
    </g>
  );
}

interface FunnelShape {
  axis: "y" | "z";
  center: Point;
  /** Depth and radius: the edge around the meter, where the slope starts, and the narrow end. */
  rim: Point;
  seam: Point;
  neck: Point;
}

const PLASTIC = { top: "#f1f7fd", front: "#c9dbee", side: "#a3bfdb" };

/** One band of the funnel, shaded strip by strip: its outside, or the inside seen through the mouth. */
function PlasticWall({
  axis,
  center,
  from: [d0, r0],
  to: [d1, r1],
  inside = false,
}: {
  axis: "y" | "z";
  center: Point;
  from: Point;
  to: Point;
  inside?: boolean;
}) {
  const slope = (r0 - r1) / (d1 - d0);
  // The viewer stands at (1, 1, 1); this is how far around the wall still faces that way.
  const outer = Math.acos(-slope / Math.SQRT2);
  const turn = inside ? Math.PI - outer : outer;
  const [start, size] = [Math.PI * (inside ? 1.25 : 0.25) - turn, (2 * turn) / 36];
  const length = Math.hypot(1, slope) * (inside ? -1 : 1);
  return Array.from({ length: 36 }, (_, index) => {
    const from = start + index * size;
    const [u, v] = [Math.cos(from + size / 2) / length, Math.sin(from + size / 2) / length];
    const along = slope / length;
    const [y, z] = axis === "y" ? [along, v] : [v, along];
    const lit = 0.34 + 0.62 * z + 0.12 * y - 0.3 * u - (inside ? 0.3 : 0);
    const light = Math.min(1, Math.max(0, lit));
    const mix = [
      [146, 243],
      [176, 248],
      [207, 253],
    ].map(([dark, bright]) => Math.round(dark + (bright - dark) * light));
    const fill = `rgb(${mix.join(" ")})`;
    const arc = { from, to: from + size, steps: 2 };
    return (
      <polygon
        key={index}
        points={toPoints([
          ...ring(axis, center, r0, d0, arc),
          ...ring(axis, center, r1, d1, arc).reverse(),
        ])}
        fill={fill}
        stroke={fill}
      />
    );
  });
}

/** The printed funnel that caps a meter and carries the reader, in solid plastic. */
function Funnel({ axis, center, rim, seam, neck }: FunnelShape) {
  const edge = ([depth, radius]: Point) => (
    <polyline
      points={toPoints(
        ring(axis, center, radius, depth, { from: -Math.PI / 4, to: (3 * Math.PI) / 4 }),
      )}
    />
  );
  return (
    <g>
      <PlasticWall axis={axis} center={center} from={rim} to={seam} />
      <PlasticWall axis={axis} center={center} from={seam} to={neck} />
      <g fill="none" stroke="#fff" strokeWidth={1.8}>
        {edge(seam)}
      </g>
      <g fill="none" stroke="#7f9dbd" strokeWidth={1.6}>
        {edge(rim)}
      </g>
    </g>
  );
}

const BRASS = { top: "#f3d08a", front: "#cf9a45", side: "#9a6a28" };

function Signal({ x, y }: { x: number; y: number }) {
  return (
    <g fill="none" stroke="#e88022" strokeWidth={3.4} strokeLinecap="round">
      {[9, 17, 25].map((r, index) => (
        <path
          key={r}
          d={`M${x - r * 0.72} ${y - r * 0.7}a${r} ${r} 0 0 1 ${r * 1.44} 0`}
          className={css.signal}
          style={{ animationDelay: `${1.7 + index * 0.16}s` }}
        />
      ))}
    </g>
  );
}

/** The number after it reached HeyRoom, with the way it came. */
function Received({
  path,
  x,
  y,
  label,
  value,
  sent,
  cycle,
  mounted,
}: {
  path: string;
  x: number;
  y: number;
  label: string;
  value: string;
  sent: number;
  cycle: number;
  mounted: boolean;
}) {
  return (
    <g>
      {mounted ? (
        <>
          <path d={path} fill="none" stroke="#9fb3c8" strokeWidth={2} strokeDasharray="1 7" />
          <path
            key={cycle}
            d={path}
            pathLength={100}
            fill="none"
            stroke="#e88022"
            strokeWidth={6}
            strokeLinecap="round"
            className={css.packet}
          />
        </>
      ) : null}
      <g transform={`translate(${x} ${y})`}>
        <rect
          x={0.75}
          y={0.75}
          width={178}
          height={64}
          rx={8}
          fill="#fff"
          stroke="#d5e0ec"
          strokeWidth={1.5}
        />
        <rect
          x={12}
          y={12}
          width={5}
          height={41}
          rx={2.5}
          fill={mounted ? "#e88022" : "#b9c8da"}
        />
        <text x={28} y={26} fontSize={15} fill="#64748b">
          {label}
        </text>
        <text
          key={sent}
          x={28}
          y={51}
          fontSize={22}
          fontWeight={700}
          fill={mounted ? "#123b70" : "#64748b"}
          className={css.arrive}
        >
          {value}
        </text>
      </g>
    </g>
  );
}

function SceneDefs({ id }: { id: string }) {
  return (
    <defs>
      <filter id={`${id}-blur`} x="-20%" y="-30%" width="140%" height="160%">
        <feGaussianBlur stdDeviation={9} />
      </filter>
      <radialGradient id={`${id}-light`}>
        <stop offset="0.2" stopColor="#ffd84d" stopOpacity={0.75} />
        <stop offset="1" stopColor="#ffd84d" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-bulb`} cx="0.5" cy="0.62" r="0.6">
        <stop offset="0" stopColor="#fffdf0" />
        <stop offset="0.55" stopColor="#ffe68a" />
        <stop offset="1" stopColor="#ffc93c" />
      </radialGradient>
      <linearGradient id={`${id}-black`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4b5563" />
        <stop offset="0.45" stopColor="#1f2630" />
        <stop offset="1" stopColor="#0b0f16" />
      </linearGradient>
      <linearGradient id={`${id}-paint`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a74f0" />
        <stop offset="0.4" stopColor="#1f45cc" />
        <stop offset="1" stopColor="#132a86" />
      </linearGradient>
      <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3d08a" />
        <stop offset="0.45" stopColor="#cf9a45" />
        <stop offset="1" stopColor="#8a5a1e" />
      </linearGradient>
    </defs>
  );
}

const floorShadow: Point[] = [
  project(-0.1, 0.2, -0.1),
  project(5.6, 0.2, -0.1),
  project(5.6, 3.4, -0.1),
  project(-0.1, 3.4, -0.1),
];

interface SceneProps {
  id: string;
  reading: number;
  sent: number;
  label: string;
  format: (value: number) => string;
  /** The funnel and reader are on the meter. */
  mounted: boolean;
}

/** Funnel and reader move as one piece, straight off the meter along its axis. */
function Removable({
  mounted,
  axis,
  shift,
  children,
}: {
  mounted: boolean;
  axis: string;
  shift: string;
  children: ReactNode;
}) {
  return (
    <>
      <path
        d={axis}
        stroke="#7f9dbd"
        strokeWidth={1.8}
        strokeDasharray="2 7"
        className={cn(
          "transition-opacity duration-300",
          mounted ? "opacity-0" : "opacity-100",
        )}
      />
      <g
        className="transition-transform duration-1000 ease-in-out motion-reduce:transition-none"
        style={{ transform: mounted ? "none" : shift }}
      >
        {children}
      </g>
    </>
  );
}

const VIEW_BOX = "-222 -300 530 590";

/** A lit bulb hanging from its wire, with the light it throws on the floor. */
function Bulb({ id, at }: { id: string; at: [number, number, number] }) {
  const [x, y] = project(...at);
  return (
    <g>
      <clipPath id={`${id}-floor`}>
        <polygon
          points={toPoints([
            project(0, 0.2, 0),
            project(5.4, 0.2, 0),
            project(5.4, 3.1, 0),
            project(0, 3.1, 0),
          ])}
        />
      </clipPath>
      <g clipPath={`url(#${id}-floor)`}>
        <g transform={onTop(at[0], at[1], 0)}>
          <circle r={74} fill={`url(#${id}-light)`} />
        </g>
      </g>
      <g transform={`translate(${x} ${y})`}>
        <circle cy={58} r={88} fill={`url(#${id}-light)`} className={css.lamp} />
        <path
          d="M-11 20C-11 32 -34 38 -34 62a34 34 0 0 0 68 0C34 38 11 32 11 20z"
          fill={`url(#${id}-bulb)`}
          stroke="#f0a92b"
          strokeWidth={1.6}
        />
        <path
          d="M-6 22v20l-7 16 6 -7 7 9 7 -9 6 7 -7 -16V22"
          fill="none"
          stroke="#e07a12"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M-24 58a24 24 0 0 1 9 -15"
          fill="none"
          stroke="#fff"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path d="M-12 -4a12 5 0 0 1 24 0v24a12 5 0 0 1 -24 0z" fill="#1f2937" />
        <path d="M-12 11a12 5 0 0 0 24 0" fill="none" stroke="#64748b" strokeWidth={2} />
      </g>
    </g>
  );
}

function ElectricityScene({ id, reading, sent, label, format, mounted }: SceneProps) {
  const [mx, mz] = [1.85, 3.2];
  const center: Point = [mx, mz];
  const funnel: FunnelShape = {
    axis: "y",
    center,
    rim: [0.55, 1.33],
    seam: [0.95, 1.33],
    neck: [2.4, 0.56],
  };
  const socket: Box = {
    x0: mx - 0.72,
    x1: mx + 0.72,
    y0: 2.3,
    y1: 2.6,
    z0: mz - 0.78,
    z1: mz + 0.78,
  };
  const reader: Box = {
    x0: mx - 0.6,
    x1: mx + 0.6,
    y0: 2.6,
    y1: 2.88,
    z0: mz - 0.66,
    z1: mz + 0.66,
  };
  const lamp: [number, number] = [4.2, 1.35];
  const foot = (y: number): Point[] => [
    project(mx - 0.92, y, mz - 0.8),
    project(mx + 0.92, y, mz - 0.8),
    project(mx + 0.72, y, 1.3),
    project(mx - 0.72, y, 1.3),
  ];
  // From the street into the meter, straight on to the breaker, then down to the lamp.
  const wires = [
    line([mx, 0.24, 4.75], [mx, 0.24, 4.2]),
    line([2.9, 0.24, mz], [3.9, 0.24, mz]),
    line([lamp[0], 0.24, 2.8], [lamp[0], 0.24, 2.05], [...lamp, 2.05], [...lamp, 1.9]),
  ];
  const [cableX, cableY] = project(mx - 0.3, 2.74, mz - 0.66);
  return (
    <svg viewBox={VIEW_BOX} className="block w-full" aria-hidden="true" focusable="false">
      <SceneDefs id={id} />
      <Shadow id={id} points={floorShadow} />
      <Block box={{ x0: 0, x1: 5.4, y0: 0, y1: 3.1, z0: -0.12, z1: 0 }} paint={WHITE} />
      <Block
        box={{ x0: 0, x1: 5.4, y0: 0, y1: 0.2, z0: 0, z1: 4.75 }}
        paint={{ top: "#f4fbf8", front: "#dcefe8", side: "#b4d3c8" }}
      />

      {wires.map((d) => (
        <g key={d} fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d={d} stroke="#fff" strokeWidth={10} opacity={0.7} />
          <path d={d} stroke="#334155" strokeWidth={6} />
          <path d={d} stroke="#ffd23f" strokeWidth={3.4} className={css.current} />
        </g>
      ))}

      {/* The black round meter of Vietnamese houses: terminal foot, number plate, thick glass. */}
      <polygon points={hull(foot(0.2), foot(0.5))} fill="#0b0f16" />
      <polygon
        points={toPoints(foot(0.5))}
        fill="#232a35"
        stroke="#3b4554"
        strokeWidth={1.2}
      />
      <g transform={onFront(mx, 0.5, 1.62)}>
        <circle r={4} fill="#c9a24a" />
        <path d="M-2.5 0h5" stroke="#7a5b1e" strokeWidth={1.4} />
      </g>
      <polygon
        points={hull(ring("y", center, 1.25, 0.2), ring("y", center, 1.25, 0.5))}
        fill={`url(#${id}-black)`}
      />
      <g transform={onFront(mx, 0.5, mz)}>
        <circle r={75} fill="#0f141c" />
        <circle r={69} fill="#1b222d" />
        <rect x={-53} y={-57} width={106} height={114} rx={22} fill="#fbfcfe" />
        <text
          y={-37}
          textAnchor="middle"
          fontSize={9.6}
          fontWeight={700}
          fill="#1f2937"
          textLength={84}
          lengthAdjust="spacingAndGlyphs"
        >
          CÔNG TƠ ĐIỆN
        </text>
        <rect x={-50} y={-30} width={100} height={25} rx={1.5} fill="#0f172a" />
        <g transform="translate(-14 -17.5)">
          <Drums id={id} value={reading} size={13} />
        </g>
        {/* Tenths of a kWh, the red drum. */}
        <rect x={20} y={-26} width={11} height={17} rx={1.5} fill="#fff" />
        <text
          x={25.5}
          y={-12.5}
          textAnchor="middle"
          fontSize={12}
          fontWeight={700}
          fill="#dc2626"
        >
          1
        </text>
        <text x={41} y={-14} textAnchor="middle" fontSize={7.4} fontWeight={700} fill="#fff">
          kWh
        </text>
        {/* The wheel that turns while power is used. */}
        <rect x={-50} y={3} width={100} height={15} rx={1.5} fill="#0f172a" />
        <rect x={-28} y={5} width={56} height={11} fill="#94a3b8" />
        <path d="M-28 10.5h56" stroke="#e2e8f0" strokeWidth={4} />
        <path d="M-28 10.5h56" stroke="#e11d48" strokeWidth={4} className={css.wheel} />
        <path d="M34 10.5h10m-4 -3.5 4 3.5-4 3.5" fill="none" stroke="#fff" strokeWidth={2} />
        <path
          d="M-50 24h100M-50 33h100M-50 24v9M-24 24v9M10 24v9M50 24v9"
          stroke="#64748b"
          strokeWidth={1.2}
        />
        <path
          d="M-34 38v9M-31 38v9M-26 38v9M-22 38v9M-19 38v9M-13 38v9M-9 38v9M-6 38v9M0 38v9M4 38v9M7 38v9M13 38v9M16 38v9M21 38v9M26 38v9M29 38v9M34 38v9"
          stroke="#1f2937"
          strokeWidth={1.7}
        />
      </g>
      <polygon
        points={hull(ring("y", center, 1.25, 0.5), ring("y", center, 1.18, 0.62))}
        fill="#cfe4f4"
        opacity={0.16}
      />
      <g transform={onFront(mx, 0.62, mz)} fill="none" stroke="#fff" strokeLinecap="round">
        <circle r={70.8} stroke="#aebdcd" strokeWidth={4.5} opacity={0.75} />
        <circle r={70.8} strokeWidth={1.6} />
        <path d="M-57 -26a63 63 0 0 1 33 -32" strokeWidth={5} opacity={0.8} />
      </g>

      <Block
        box={{ x0: 3.8, x1: 4.6, y0: 0.2, y1: 0.5, z0: 2.68, z1: 3.72 }}
        paint={{ top: "#fffdf6", front: "#f4ecd8", side: "#d9cdb0" }}
      />
      <g transform={onFront(4.2, 0.5, 3.2)}>
        <rect x={-13} y={-20} width={26} height={40} rx={3} fill="#334155" />
        <rect x={-6} y={-14} width={12} height={16} rx={2} fill="#f8fafc" />
        <circle cy={12} r={3} fill="#fb923c" className={css.blink} />
      </g>

      <Bulb id={id} at={[...lamp, 1.95]} />

      <Removable
        mounted={mounted}
        axis={line([mx, 0.62, mz], [mx, 2.6, mz])}
        shift="translate(-98.7px, 57px)"
      >
        <Funnel {...funnel} />
        <path
          d={`M${cableX} ${cableY - 4}c0 46 -34 40 -34 92`}
          fill="none"
          stroke="#64748b"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <Block box={socket} paint={PLASTIC} />
        <Reader box={reader} back="front" />
        {mounted ? (
          <Signal
            key={`signal-${reading}`}
            x={project(mx + 0.48, 2.72, mz + 0.66)[0]}
            y={project(mx + 0.48, 2.72, mz + 0.66)[1] - 24}
          />
        ) : null}
      </Removable>
      <Received
        path="M-94 -40C-180 -20 -196 90 -150 206"
        x={-216}
        y={206}
        label={label}
        value={format(sent)}
        sent={sent}
        cycle={reading}
        mounted={mounted}
      />
    </svg>
  );
}

/** One brass union of the water meter: six-sided nut, then the threaded end, along the pipe. */
function Union({
  id,
  cy,
  z,
  from,
  to,
}: {
  id: string;
  cy: number;
  z: number;
  from: number;
  to: number;
}) {
  const nut = (x: number) => ring("x", [cy, z], 0.36, x, { steps: 6 });
  const end = Math.max(from, to);
  return (
    <g>
      <polygon points={hull(nut(from), nut(to))} fill={`url(#${id}-brass)`} />
      {[0, 1, 2].map((side) => (
        <path
          key={side}
          d={line(
            [
              from,
              cy + 0.36 * Math.cos((side * Math.PI) / 3),
              z + 0.36 * Math.sin((side * Math.PI) / 3),
            ],
            [
              to,
              cy + 0.36 * Math.cos((side * Math.PI) / 3),
              z + 0.36 * Math.sin((side * Math.PI) / 3),
            ],
          )}
          stroke="#fbe3b0"
          strokeWidth={1.6}
          opacity={0.8}
        />
      ))}
      <polygon points={toPoints(nut(end))} fill="#b07c33" stroke="#f3d08a" strokeWidth={1.2} />
    </g>
  );
}

function WaterScene({ id, reading, sent, label, format, mounted }: SceneProps) {
  const [cx, cy, pz] = [1.95, 2, 0.56];
  const center: Point = [cx, cy];
  const axisOfPipe: Point = [cy, pz];
  const funnel: FunnelShape = {
    axis: "z",
    center,
    rim: [1.02, 1.1],
    seam: [1.4, 1.1],
    neck: [2.5, 0.52],
  };
  const socket: Box = {
    x0: cx - 0.68,
    x1: cx + 0.68,
    y0: cy - 0.68,
    y1: cy + 0.68,
    z0: 2.4,
    z1: 2.68,
  };
  const reader: Box = {
    x0: cx - 0.56,
    x1: cx + 0.56,
    y0: cy - 0.56,
    y1: cy + 0.56,
    z0: 2.68,
    z1: 2.96,
  };
  const pipeIn = line([0, cy, pz], [0.45, cy, pz]);
  const pipeOut = line(
    [3.72, cy, pz],
    [4.2, cy, pz],
    [4.2, 0.4, pz],
    [4.85, 0.4, pz],
    [4.85, 0.4, 2.3],
  );
  const pipe = (d: string) => (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="#7fa3c7" strokeWidth={19} />
      <path d={d} stroke="#dcecfa" strokeWidth={14} />
      <path d={d} stroke="#38a1f0" strokeWidth={8} opacity={0.35} />
      <path
        d={d}
        stroke="#1d86dc"
        strokeWidth={7}
        strokeLinecap="round"
        className={css.water}
      />
    </g>
  );
  const lug = (x: number, y: number): Box => ({
    x0: x - 0.1,
    x1: x + 0.1,
    y0: y - 0.1,
    y1: y + 0.1,
    z0: 0.86,
    z1: 1.08,
  });
  const [tapX, tapY] = project(4.85, 1.1, 2.12);
  const [dropX, dropY] = project(4.85, 1.1, 0.5);
  return (
    <svg viewBox={VIEW_BOX} className="block w-full" aria-hidden="true" focusable="false">
      <SceneDefs id={id} />
      <Shadow id={id} points={floorShadow} />
      <Block
        box={{ x0: 0, x1: 5.4, y0: 0, y1: 3.3, z0: -0.3, z1: 0 }}
        paint={{ top: "#ece7de", front: "#d8d0c3", side: "#bfb5a5" }}
      />
      <Block box={{ x0: 0, x1: 5.4, y0: 0, y1: 0.2, z0: 0, z1: 3.6 }} paint={WHITE} />
      <path
        d={[1.2, 2.4]
          .map((z) => line([0, 0.2, z], [5.4, 0.2, z]))
          .concat([1.08, 2.16, 3.24, 4.32].map((x) => line([x, 0.2, 0], [x, 0.2, 3.6])))
          .join("")}
        stroke="#d5e0ec"
        strokeWidth={1.6}
      />
      <polygon
        points={hull(
          ring("x", [cy, 0], 0.2, 0.2),
          ring("z", center, 1, 0),
          ring("x", [cy, 0], 0.2, 3.9),
        )}
        fill="#5b5346"
        opacity={0.3}
        filter={`url(#${id}-blur)`}
      />

      {/* The blue water meter with brass unions, lying in the pipe. */}
      {pipe(pipeIn)}
      <polygon
        points={hull(ring("x", axisOfPipe, 0.2, 0.15), ring("x", axisOfPipe, 0.2, 0.45))}
        fill={`url(#${id}-brass)`}
      />
      <Union id={id} cy={cy} z={pz} from={0.35} to={0.62} />
      <polygon
        points={hull(ring("x", axisOfPipe, 0.27, 0.62), ring("x", axisOfPipe, 0.52, 1.5))}
        fill={`url(#${id}-paint)`}
      />
      <polygon
        points={hull(
          ring("z", center, 0.62, 0.02),
          ring("z", center, 0.98, 0.42),
          ring("z", center, 0.98, 0.84),
        )}
        fill={`url(#${id}-paint)`}
      />
      <polygon
        points={hull(ring("x", axisOfPipe, 0.52, 2.45), ring("x", axisOfPipe, 0.27, 3.35))}
        fill={`url(#${id}-paint)`}
      />
      <path
        d={line([2.85, cy + 0.24, pz + 0.28], [3.2, cy + 0.14, pz + 0.2])}
        stroke="#fff"
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.55}
      />
      <Union id={id} cy={cy} z={pz} from={3.35} to={3.66} />
      <polygon
        points={hull(ring("x", axisOfPipe, 0.2, 3.66), ring("x", axisOfPipe, 0.2, 3.76))}
        fill="#8a5a1e"
      />
      {pipe(pipeOut)}

      <polygon
        points={hull(ring("z", center, 1.02, 0.84), ring("z", center, 1.02, 1.2))}
        fill={`url(#${id}-brass)`}
      />
      <Block box={lug(cx + 0.72, cy + 0.76)} paint={BRASS} />
      <Block box={lug(cx - 0.6, cy + 0.88)} paint={BRASS} />
      <g transform={onTop(cx, cy, 1.2)}>
        <circle r={61} fill="#e7bd70" />
        <circle r={55} fill="#a87430" />
        <circle r={51} fill="#f8fbff" />
        <g transform="translate(0 -17)">
          <Drums id={id} value={reading} size={14} />
        </g>
        <text x={0} y={-33} textAnchor="middle" fontSize={11} fontWeight={700} fill="#dc2626">
          m³
        </text>
        {[
          [-34, 12],
          [-14, 30],
          [14, 30],
          [34, 12],
        ].map(([x, y], index) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r={9} fill="#fff" stroke="#fb7185" strokeWidth={1.6} />
            <circle r={3.6} fill="#e11d48" />
            <path
              d="M0 0V-7.4"
              stroke="#e11d48"
              strokeWidth={2.4}
              strokeLinecap="round"
              className={index === 3 ? css.needle : undefined}
              transform={index === 3 ? undefined : `rotate(${index * 80 + 30})`}
            />
          </g>
        ))}
        <path d="M0 3l5 8h-10z" fill="#334155" />
      </g>

      {/* Tap and bucket. */}
      <path
        d={line([4.85, 0.4, 2.3], [4.85, 1.1, 2.3], [4.85, 1.1, 2.12])}
        fill="none"
        stroke="#94a3b8"
        strokeWidth={13}
        strokeLinejoin="round"
      />
      <path
        d={`M${project(4.85, 0.4, 2.3).join(" ")}m-13 -14h26`}
        stroke="#e88022"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <polygon
        points={hull(ring("z", [4.85, 1.1], 0.34, 0), ring("z", [4.85, 1.1], 0.42, 0.5))}
        fill="#0f766e"
      />
      <g transform={onTop(4.85, 1.1, 0.5)}>
        <circle r={25} fill="#0b5f59" />
        <circle r={21} fill="#7cc4f8" />
        <circle r={12} fill="none" stroke="#fff" strokeWidth={2} className={css.ripple} />
      </g>
      <path
        d={`M${tapX} ${tapY + 5}V${dropY}`}
        stroke="#7cc4f8"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d={`M${dropX} ${tapY + 5}V${dropY}`}
        stroke="#1d86dc"
        strokeWidth={4}
        className={css.fall}
      />

      <Removable
        mounted={mounted}
        axis={line([cx, cy, 1.2], [cx, cy, 2.9])}
        shift="translate(0px, -102px)"
      >
        <Funnel {...funnel} />
        <Block box={socket} paint={PLASTIC} />
        <Reader box={reader} back="top" />
        {mounted ? (
          <Signal
            key={`signal-${reading}`}
            x={project(reader.x1 - 0.12, reader.y0 + 0.12, reader.z1)[0]}
            y={project(reader.x1 - 0.12, reader.y0 + 0.12, reader.z1)[1] - 24}
          />
        ) : null}
      </Removable>
      <Received
        path="M-62 -58C-190 -48 -205 100 -150 206"
        x={-216}
        y={206}
        label={label}
        value={format(sent)}
        sent={sent}
        cycle={reading}
        mounted={mounted}
      />
    </svg>
  );
}

const PARTS = ["shell", "board", "camera", "cover", "funnel"] as const;
/** Taken apart, the case shut, or the shut case sitting in its funnel. */
type PartsView = "apart" | "shut" | "fitted";

/** How far each layer moves back when the case is shut, so the cover meets the case with no gap. */
const SHUT = [0, -0.1, -0.25, -0.25, -0.5];

/** Keeps each view in the middle of the frame. */
const PLACE: Record<PartsView, string> = {
  apart: "none",
  shut: "translate(-285px, 98px) scale(1.4)",
  fitted: "translate(-190px, 105px) scale(1.4)",
};

/** The reader taken apart. Layers slide along its depth, the way floors lift off the house map. */
function ReaderParts({ id, view }: { id: string; view: PartsView }) {
  const open = view === "apart";
  const [w, h] = [2.1, 2.7];
  const lens: Point = [1.13, 1.85];
  const lamp: Point = [1.62, 1];
  // The funnel in its place of the drawing: holder, narrow end, start of the straight edge, mouth.
  const bore: Point = [1.1, 1.6];
  const [neck, seam, mouth]: Point[] = [
    [1.3, 1],
    [2.05, 1.85],
    [2.45, 1.85],
  ];
  const layer = (index: number, corner: [number, number, number], children: ReactNode) => {
    const funnel = index === 4;
    const step = open
      ? funnel
        ? 7.5
        : index * 1.75
      : funnel && view === "shut"
        ? 0.4
        : SHUT[index];
    const [x, y] = project(...corner);
    return (
      <g
        className={cn(
          "transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none",
          funnel && view === "shut" ? "opacity-0" : "opacity-100",
        )}
        style={{
          transform: `translate(${-step * 51.96}px, ${step * 30}px)`,
          transitionDelay: `${(open ? index : 4 - index) * 60}ms`,
        }}
      >
        {children}
        <g
          transform={`translate(${x} ${y - 18})`}
          className={cn("transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        >
          <circle r={18} fill="#fff" stroke="#e88022" strokeWidth={2.4} />
          <text y={7} textAnchor="middle" fontSize={20} fontWeight={700} fill="#a75211">
            {index + 1}
          </text>
        </g>
      </g>
    );
  };
  // The camera stands out of the cover: foot, barrel, front ring, then the curved glass.
  const camera = (
    <>
      <polygon
        points={hull(ring("y", lens, 0.6, 0.95), ring("y", lens, 0.6, 1.03))}
        fill="#123b70"
      />
      <polygon points={toPoints(ring("y", lens, 0.6, 1.03))} fill="#4a86cf" />
      <polygon
        points={hull(ring("y", lens, 0.5, 1.03), ring("y", lens, 0.5, 1.32))}
        fill={`url(#${id}-black)`}
      />
      <polygon
        points={hull(ring("y", lens, 0.5, 1.32), ring("y", lens, 0.46, 1.4))}
        fill="#64748b"
      />
      <g transform={onFront(lens[0], 1.4, lens[1])}>
        <circle r={27.6} fill="#1e293b" />
        <circle r={22} fill="#e88022" />
        <circle r={20} fill="#0b1424" />
      </g>
      <polygon
        points={hull(ring("y", lens, 0.32, 1.4), ring("y", lens, 0.2, 1.48))}
        fill="#14386b"
      />
      <g transform={onFront(lens[0], 1.46, lens[1])}>
        <circle r={13} fill="#1f5596" />
        <circle r={7} fill="#0b2545" />
        <circle cx={-5} cy={-6} r={4} fill="#fff" opacity={0.9} />
        <path
          d="M4 11a12 12 0 0 0 7 -7"
          fill="none"
          stroke="#8fc0f5"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </g>
    </>
  );
  const axis = (x: number, z: number) => line([x, 0.5, z], [x, open ? 8.4 : 0.9, z]);
  return (
    <svg
      viewBox="-575 -200 715 590"
      className="block w-full"
      aria-hidden="true"
      focusable="false"
    >
      <SceneDefs id={id} />
      {/* The shut device moves to the middle of the frame, a little larger. */}
      <g
        className="transition-transform duration-700 ease-out motion-reduce:transition-none"
        style={{ transform: PLACE[view] }}
      >
        <g
          className={cn("transition-opacity duration-500", open ? "opacity-100" : "opacity-0")}
        >
          <Shadow
            id={id}
            points={[
              project(0, 0.2, -0.6),
              project(w + 0.2, 0.2, -0.6),
              project(w + 0.2, 9, -0.6),
              project(0, 9, -0.6),
            ]}
          />
        </g>
        <path
          d={axis(0.12, 0.12) + axis(w - 0.12, 0.12) + axis(w - 0.12, h - 0.12)}
          stroke="#9fb3c8"
          strokeWidth={1.6}
          strokeDasharray="2 7"
          className={cn("transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        {layer(
          0,
          [0, 0.5, h],
          <>
            {/* Power cable. */}
            <path
              d={`M${project(w * 0.7, 0.25, 0.1).join(" ")}c4 52 -6 66 34 78`}
              fill="none"
              stroke="#94a3b8"
              strokeWidth={8}
              strokeLinecap="round"
            />
            <Block box={{ x0: 0, x1: w, y0: 0, y1: 0.5, z0: 0, z1: h }} paint={NAVY} />
            <polygon
              points={toPoints(
                facePanel(
                  { x0: 0, x1: w, y0: 0, y1: 0.5, z0: 0, z1: h },
                  "front",
                  [0.07, 0.93],
                  [0.055, 0.945],
                ),
              )}
              fill="#0d2c55"
            />
            <g transform={onFront(0, 0.5, h)}>
              {[
                [16, 16],
                [110, 16],
                [16, 146],
                [110, 146],
              ].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={4} fill="#4a86cf" />
              ))}
            </g>
          </>,
        )}
        {layer(
          1,
          [0.2, 0.6, h - 0.25],
          <>
            <Block
              box={{ x0: 0.2, x1: w - 0.2, y0: 0.5, y1: 0.6, z0: 0.25, z1: h - 0.25 }}
              paint={{ top: "#4b5563", front: "#1f2937", side: "#111827" }}
            />
            <g transform={onFront(0.2, 0.6, h - 0.25)}>
              {Array.from({ length: 8 }, (_, index) => (
                <g key={index} fill="#fbbf24">
                  <circle cx={7} cy={22 + index * 13} r={3} />
                  <circle cx={95} cy={22 + index * 13} r={3} />
                </g>
              ))}
              <path
                d="M20 12h12v-6h12v6h12v-6h12v6h12"
                fill="none"
                stroke="#fbbf24"
                strokeWidth={2.4}
              />
              <rect x={22} y={24} width={58} height={48} rx={3} fill="#cbd5e1" />
              <path
                d="M41 47a14 14 0 0 1 20 0M46 53a7 7 0 0 1 10 0"
                fill="none"
                stroke="#475569"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={51} cy={59} r={2.4} fill="#475569" />
              <rect x={24} y={84} width={24} height={20} rx={2} fill="#475569" />
              <rect x={58} y={84} width={20} height={12} rx={2} fill="#475569" />
              <path
                d="M36 104v16h30v-24"
                fill="none"
                stroke="#34d399"
                strokeWidth={2.4}
                className={css.circuit}
              />
              <circle cx={78} cy={112} r={4} fill="#5eead4" className={css.blink} />
            </g>
          </>,
        )}
        {layer(
          2,
          [0.4, 0.75, h - 0.32],
          <>
            <Block
              box={{ x0: 0.4, x1: w - 0.2, y0: 0.6, y1: 0.75, z0: 0.72, z1: h - 0.32 }}
              paint={{ top: "#ffffff", front: "#e2e8f0", side: "#b6c2d1" }}
            />
            <polygon
              points={hull(ring("y", lens, 0.42, 0.75), ring("y", lens, 0.42, 1.1))}
              fill="#334155"
            />
            <g transform={onFront(lens[0], 1.1, lens[1])}>
              <circle r={25.2} fill="#0f172a" />
              <circle r={18} fill="#1f5596" />
              <circle r={10} fill="#0b2545" />
              <circle cx={-7} cy={-8} r={5} fill="#fff" opacity={0.85} />
            </g>
            <g transform={onFront(lamp[0], 0.75, lamp[1])}>
              <rect
                x={-12}
                y={-7}
                width={24}
                height={14}
                rx={3}
                fill="#fff7d6"
                stroke="#f5b02e"
                strokeWidth={2}
              />
              <rect
                x={-12}
                y={-7}
                width={24}
                height={14}
                rx={3}
                fill="#ffc61a"
                className={css.glow}
              />
            </g>
          </>,
        )}
        {layer(
          3,
          [0, 0.95, h],
          <>
            <Block box={{ x0: 0, x1: w, y0: 0.75, y1: 0.95, z0: 0, z1: h }} paint={NAVY} />
            <g transform={onFront(0, 0.95, h)}>
              <rect
                x={lamp[0] * 60 - 15}
                y={(h - lamp[1]) * 60 - 8}
                width={30}
                height={16}
                rx={4}
                fill="#0d2c55"
              />
              <rect
                x={lamp[0] * 60 - 12}
                y={(h - lamp[1]) * 60 - 5}
                width={24}
                height={10}
                rx={2.5}
                fill="#ffe9a3"
              />
              <rect y={150} width={126} height={12} fill="#e88022" />
              <text
                x={63}
                y={139}
                textAnchor="middle"
                fontSize={15}
                fontWeight={700}
                fill="#fff"
              >
                HeyRoom
              </text>
            </g>
            {camera}
          </>,
        )}
        {layer(
          4,
          [-0.12, 0.95, h + 0.12],
          <>
            <Block
              box={{ x0: -0.12, x1: w + 0.12, y0: 0.95, y1: 1.3, z0: -0.12, z1: h + 0.12 }}
              paint={PLASTIC}
            />
            <PlasticWall axis="y" center={bore} from={neck} to={seam} />
            <PlasticWall axis="y" center={bore} from={seam} to={mouth} />
            {/* Through the mouth: the inside wall, down to the camera when the device is in place. */}
            <clipPath id={`${id}-mouth`}>
              <polygon points={toPoints(ring("y", bore, mouth[1], mouth[0]))} />
            </clipPath>
            <g clipPath={`url(#${id}-mouth)`}>
              <polygon points={toPoints(ring("y", bore, neck[1], neck[0]))} fill="#1d3f6b" />
              <g
                transform="translate(-13 7.5)"
                className={cn(
                  "transition-opacity duration-500",
                  view === "fitted" ? "opacity-100" : "opacity-0",
                )}
              >
                {camera}
              </g>
              <PlasticWall axis="y" center={bore} from={neck} to={seam} inside />
              <PlasticWall axis="y" center={bore} from={seam} to={mouth} inside />
            </g>
            <polygon
              points={toPoints(ring("y", bore, mouth[1], mouth[0]))}
              fill="none"
              stroke="#7f9dbd"
              strokeWidth={5}
            />
            <polygon
              points={toPoints(ring("y", bore, mouth[1], mouth[0]))}
              fill="none"
              stroke="#fff"
              strokeWidth={2.4}
            />
          </>,
        )}
      </g>
    </svg>
  );
}

const CYCLE_MS = 5000;
/** When the packet reaches HeyRoom, see `packet` in the stylesheet. */
const ARRIVES_MS = 3300;
const START = { electricity: 1302, water: 94 };

/** Buttons in one frame; the pressed one is the state on screen. */
function Switch<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex max-w-full rounded-md border border-[#b9c8da] bg-white p-1"
    >
      {options.map(([option, text]) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn(
            "min-h-10 rounded-[5px] px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:px-4",
            option === value ? "bg-[#123b70] text-white" : "text-[#123b70] hover:bg-[#f1f6fb]",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function MeterCard({
  id,
  meter,
  step,
  visible,
}: {
  id: string;
  meter: "electricity" | "water";
  step: number;
  visible: boolean;
}) {
  const t = useTranslations("public.about.model");
  const fmt = useFormat();
  const card = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [sent, setSent] = useState(0);

  // The meter is shown bare first, then the device goes on by itself, once.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const reveal = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        reveal.disconnect();
        timer = setTimeout(() => setMounted(true), 1200);
      },
      { threshold: 0.6 },
    );
    if (card.current) reveal.observe(card.current);
    return () => {
      reveal.disconnect();
      clearTimeout(timer);
    };
  }, []);

  // A meter without the device keeps counting, but HeyRoom hears nothing.
  useEffect(() => {
    if (!visible || !mounted) return;
    const arrive = setTimeout(() => setSent(step), ARRIVES_MS);
    return () => clearTimeout(arrive);
  }, [visible, mounted, step]);

  const Scene = meter === "water" ? WaterScene : ElectricityScene;
  return (
    <figure ref={card} className="flex flex-col rounded-lg bg-[#f1f6fb] p-4 sm:p-6">
      <Scene
        id={id}
        reading={START[meter] + step}
        sent={START[meter] + sent}
        label={t(mounted ? "received" : "last")}
        format={(value) => `${fmt.number(value)} ${meter === "water" ? "m³" : "kWh"}`}
        mounted={mounted}
      />
      <figcaption className="mt-3 flex grow flex-col items-start">
        <h3 className="text-lg font-semibold text-[#152b43]">{t(`${meter}.t`)}</h3>
        <p className="mt-1 mb-5 text-base leading-7">{t(`${meter}.b`)}</p>
        <div className="mt-auto">
          <Switch
            label={t(`${meter}.t`)}
            options={[
              ["on", t("attach")],
              ["off", t("detach")],
            ]}
            value={mounted ? "on" : "off"}
            onChange={(value) => setMounted(value === "on")}
          />
        </div>
      </figcaption>
    </figure>
  );
}

/** 3D models of the meter reader: on an electricity meter, on a water meter, and taken apart. */
export function MeterModels() {
  const t = useTranslations("public.about.model");
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const parts = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [view, setView] = useState<PartsView>("shut");
  const [step, setStep] = useState(0);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    const reveal = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setView("apart");
        reveal.disconnect();
      },
      { threshold: 0.45 },
    );
    if (root.current) watch.observe(root.current);
    if (parts.current) reveal.observe(parts.current);
    return () => {
      watch.disconnect();
      reveal.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = setTimeout(() => setStep(step + 1), CYCLE_MS);
    return () => clearTimeout(next);
  }, [visible, step]);

  return (
    <div ref={root} className={visible ? undefined : css.idle}>
      <div className="grid gap-5 md:grid-cols-2">
        {(["electricity", "water"] as const).map((meter) => (
          <MeterCard
            key={meter}
            id={`${id}-${meter}`}
            meter={meter}
            step={step}
            visible={visible}
          />
        ))}
      </div>

      <div
        ref={parts}
        className="mt-5 grid items-center gap-6 rounded-lg bg-[#f1f6fb] p-4 sm:p-6 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr] lg:gap-10"
      >
        <div className="mx-auto w-full max-w-[40rem]">
          <ReaderParts id={`${id}-parts`} view={view} />
          <div className="mt-3 text-center">
            <Switch
              label={t("inside")}
              options={[
                ["apart", t("open")],
                ["shut", t("close")],
                ["fitted", t("fit")],
              ]}
              value={view}
              onChange={setView}
            />
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#152b43]">
            {t("inside")}
          </h3>
          <ol className="mt-5 space-y-4">
            {PARTS.map((part, index) => (
              <li key={part} className="flex gap-3.5">
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-[#e88022] bg-white text-sm font-bold text-[#a75211]"
                >
                  {index + 1}
                </span>
                <p className="text-base leading-7">
                  <strong className="font-semibold text-[#152b43]">
                    {t(`parts.${part}.t`)}
                  </strong>{" "}
                  {t(`parts.${part}.b`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
