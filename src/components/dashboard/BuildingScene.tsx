"use client";

import { useId, type CSSProperties } from "react";
import {
  FLOOR_HEIGHT,
  SLAB,
  boxFaces,
  facePanel,
  project,
  roomBox,
  shortRoomName,
  toPoints,
  type Box,
  type MapRoom,
  type layoutBlock,
} from "@/lib/building-map";
import { cn } from "@/lib/utils";

interface Paint {
  top: string;
  front: string;
  side: string;
  glass: string;
  door: string;
  text: string;
}

export const ROOM_PAINT: Record<string, Paint> = {
  OCCUPIED: {
    top: "#74d0b0",
    front: "#26a47d",
    side: "#0f7b5f",
    glass: "#ffe9a3",
    door: "#0b5f49",
    text: "#06372a",
  },
  VACANT: {
    top: "#d3e6ff",
    front: "#96c0f3",
    side: "#74a8e8",
    glass: "#eef6ff",
    door: "#5f94d6",
    text: "#1e3a5f",
  },
  RESERVED: {
    top: "#fdd976",
    front: "#f5b02e",
    side: "#d98a0b",
    glass: "#fff3cf",
    door: "#a86706",
    text: "#5b3a00",
  },
  MAINTENANCE: {
    top: "#e2ded6",
    front: "#c9c3b7",
    side: "#aca596",
    glass: "#8d8678",
    door: "#8d8678",
    text: "#3f3a30",
  },
  UNPAID: {
    top: "#f7a79e",
    front: "#dd4b40",
    side: "#b5352b",
    glass: "#ffe4df",
    door: "#8c271f",
    text: "#5c130d",
  },
  UNPAID_LATER: {
    top: "#fbd3cd",
    front: "#f0a098",
    side: "#dd8278",
    glass: "#fff3f1",
    door: "#bd6258",
    text: "#6b1f17",
  },
};

const DIMMED: Paint = {
  top: "#f6f8fa",
  front: "#e8ecf1",
  side: "#dce2e9",
  glass: "#f3f5f8",
  door: "#d5dce4",
  text: "#94a3b8",
};

const OVERHANG = 0.1;

function Faces({ box, paint }: { box: Box; paint: Pick<Paint, "top" | "front" | "side"> }) {
  const faces = boxFaces(box);
  return (
    <>
      <polygon points={toPoints(faces.front)} fill={paint.front} />
      <polygon points={toPoints(faces.side)} fill={paint.side} />
      <polygon points={toPoints(faces.top)} fill={paint.top} />
    </>
  );
}

function Room({ box, paint, lastCol }: { box: Box; paint: Paint; lastCol: boolean }) {
  return (
    <g stroke="#fff" strokeWidth={1.6} strokeLinejoin="round">
      <Faces box={box} paint={paint} />
      <g stroke="none">
        <polygon
          points={toPoints(facePanel(box, "front", [0.14, 0.52], [0.36, 0.8]))}
          fill={paint.glass}
        />
        <polygon
          points={toPoints(facePanel(box, "front", [0.65, 0.88], [0, 0.78]))}
          fill={paint.door}
        />
        {lastCol ? (
          <polygon
            points={toPoints(facePanel(box, "side", [0.3, 0.7], [0.36, 0.8]))}
            fill={paint.glass}
            opacity={0.85}
          />
        ) : null}
      </g>
    </g>
  );
}

/** Holds up the floor above where a corner has no room. */
function Post({ x, y, level }: { x: number; y: number; level: number }) {
  const z0 = level * FLOOR_HEIGHT + SLAB;
  return (
    <Faces
      box={{ x0: x - 0.12, x1: x, y0: y, y1: y + 0.12, z0, z1: z0 + FLOOR_HEIGHT - SLAB }}
      paint={{ top: "#f1f5f9", front: "#f1f5f9", side: "#d3dbe5" }}
    />
  );
}

/**
 * The house itself. It is drawn for sight and mouse only; every action is also a button beside it,
 * so the drawing stays hidden from screen readers.
 */
export function BuildingScene<R extends MapRoom>({
  plan,
  openLevel,
  selectedId,
  paintOf,
  onPick,
  mini = false,
  className,
}: {
  plan: ReturnType<typeof layoutBlock<R>>;
  /** Drawn level whose rooms are seen from above; null shows the whole house. */
  openLevel?: number | null;
  selectedId?: string | null;
  /** Key of ROOM_PAINT, or null for a greyed-out room. */
  paintOf: (room: R) => string | null;
  onPick?: (floor: number | null, room?: R) => void;
  mini?: boolean;
  className?: string;
}) {
  const id = useId();
  const { levels, rows, cols, width, depth } = plan;
  const open = openLevel ?? null;
  const roofZ = levels.length * FLOOR_HEIGHT;

  const left = project(0, depth, 0)[0] - (mini ? 12 : 46);
  const right = project(width, 0, 0)[0] + (mini ? 12 : 30);
  const top = project(0, 0, roofZ + 0.75)[1];
  const bottom = project(width, depth, 0)[1] + (mini ? 14 : 34);
  // Small houses keep some air around them instead of filling the whole panel.
  const viewWidth = Math.max(right - left, mini ? 0 : 420);
  const viewHeight = Math.max(bottom - top, mini ? 0 : 300);
  const viewX = (left + right - viewWidth) / 2;
  const viewY = (top + bottom - viewHeight) / 2;
  const fontSize = Math.min(24, Math.max(15, viewWidth / 36));

  const slab = (level: number): Box => ({
    x0: -OVERHANG,
    x1: width + OVERHANG,
    y0: -OVERHANG,
    y1: depth + OVERHANG,
    z0: level * FLOOR_HEIGHT,
    z1: level * FLOOR_HEIGHT + SLAB,
  });
  const inset = 0.09;
  const roofTop = [
    project(inset, inset, roofZ + SLAB),
    project(width - inset, inset, roofZ + SLAB),
    project(width - inset, depth - inset, roofZ + SLAB),
    project(inset, depth - inset, roofZ + SLAB),
  ];
  const [tankX, tankY] = project(Math.min(width - 0.3, 1.15), 0.42, roofZ + SLAB);

  /** Floors above the open one lift away. */
  const lift = (away: boolean): { className: string; style: CSSProperties } => ({
    className: cn(
      "transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
      away && "pointer-events-none",
    ),
    style: { transform: away ? "translateY(-46px)" : "none", opacity: away ? 0 : 1 },
  });

  return (
    <svg
      viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
      className={cn("block select-none", className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={mini ? 5 : 9} />
        </filter>
        <linearGradient id={`${id}-steel`} x1="0" x2="1">
          <stop offset="0" stopColor="#cbd5e1" />
          <stop offset="0.35" stopColor="#f8fafc" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
      </defs>

      <polygon
        points={toPoints([
          project(-0.15, 0.1, 0),
          project(width + 0.45, 0.1, 0),
          project(width + 0.45, depth + 0.45, 0),
          project(-0.15, depth + 0.45, 0),
        ])}
        fill="#334155"
        opacity={0.28}
        filter={`url(#${id}-blur)`}
      />

      {levels.map((entry) => {
        const isOpen = open === entry.level;
        const away = open !== null && entry.level > open;
        const labelAt = project(0, depth, (entry.level + 0.5) * FLOOR_HEIGHT);
        const cornerFree = (row: number) =>
          !isOpen && !entry.placed.some((p) => p.row === row && p.col === cols - 1);
        const chosen = isOpen ? entry.placed.find((p) => p.room.id === selectedId) : undefined;
        return (
          <g key={entry.floor ?? "none"} {...lift(away)}>
            <g
              className={cn(
                !mini &&
                  "animate-in fade-in slide-in-from-top-6 fill-mode-backwards duration-500 motion-reduce:animate-none",
                onPick && "cursor-pointer",
              )}
              style={mini ? undefined : { animationDelay: `${entry.level * 80}ms` }}
              onClick={onPick ? () => onPick(entry.floor) : undefined}
            >
              <g stroke="#cbd5e1" strokeWidth={0.8} strokeLinejoin="round">
                <Faces
                  box={slab(entry.level)}
                  paint={{ top: "#f8fafc", front: "#ffffff", side: "#e2e8f0" }}
                />
              </g>
              {cornerFree(rows === 2 ? 0 : 1) ? (
                <Post x={width} y={0} level={entry.level} />
              ) : null}
              {entry.placed.map((placed) => (
                <g
                  key={placed.room.id}
                  className={
                    onPick ? "transition-[filter] hover:brightness-[1.06]" : undefined
                  }
                  onClick={
                    onPick
                      ? (event) => {
                          event.stopPropagation();
                          onPick(entry.floor, placed.room);
                        }
                      : undefined
                  }
                >
                  {onPick ? <title>{placed.room.name}</title> : null}
                  <Room
                    box={roomBox(placed, rows, entry.level)}
                    paint={ROOM_PAINT[paintOf(placed.room) ?? ""] ?? DIMMED}
                    lastCol={placed.col === cols - 1}
                  />
                </g>
              ))}
              {cornerFree(1) ? <Post x={width} y={depth - 0.12} level={entry.level} /> : null}
              {chosen ? (
                <polygon
                  points={toPoints(boxFaces(roomBox(chosen, rows, entry.level)).top)}
                  fill="none"
                  stroke="#ea580c"
                  strokeWidth={4}
                  strokeLinejoin="round"
                  className="pointer-events-none"
                />
              ) : null}
              {isOpen && !mini
                ? entry.placed.map((placed) => {
                    const box = roomBox(placed, rows, entry.level);
                    const [x, y] = project(
                      (box.x0 + box.x1) / 2,
                      (box.y0 + box.y1) / 2,
                      box.z1,
                    );
                    return (
                      <text
                        key={placed.room.id}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={fontSize}
                        fontWeight={700}
                        fill={(ROOM_PAINT[paintOf(placed.room) ?? ""] ?? DIMMED).text}
                        className="pointer-events-none"
                      >
                        {shortRoomName(placed.room.name)}
                      </text>
                    );
                  })
                : null}
            </g>
            {!mini && levels.length > 1 && entry.floor !== null ? (
              <text
                x={labelAt[0] - 18}
                y={labelAt[1]}
                textAnchor="end"
                dominantBaseline="central"
                fontSize={fontSize}
                fontWeight={isOpen ? 800 : 600}
                fill={isOpen ? "#0f172a" : "#94a3b8"}
              >
                {entry.floor}
              </text>
            ) : null}
          </g>
        );
      })}

      <g {...lift(open !== null)}>
        <g
          className={cn(
            !mini &&
              "animate-in fade-in slide-in-from-top-6 fill-mode-backwards duration-500 motion-reduce:animate-none",
            onPick && "cursor-pointer",
          )}
          style={mini ? undefined : { animationDelay: `${levels.length * 80}ms` }}
          onClick={onPick ? () => onPick(levels.at(-1)?.floor ?? null) : undefined}
        >
          <g stroke="#cbd5e1" strokeWidth={0.8} strokeLinejoin="round">
            <Faces
              box={slab(levels.length)}
              paint={{ top: "#ffffff", front: "#ffffff", side: "#e2e8f0" }}
            />
            <polygon points={toPoints(roofTop)} fill="#f1f5f9" />
          </g>
          {/* The steel water tank found on most Vietnamese roofs. */}
          <ellipse
            cx={tankX + 5}
            cy={tankY + 3}
            rx={19}
            ry={9}
            fill="#64748b"
            opacity={0.25}
          />
          <path
            d={`M${tankX - 15} ${tankY - 27}v27a15 7 0 0 0 30 0v-27z`}
            fill={`url(#${id}-steel)`}
          />
          <ellipse cx={tankX} cy={tankY - 27} rx={15} ry={7} fill="#f8fafc" stroke="#cbd5e1" />
          <ellipse cx={tankX} cy={tankY - 28} rx={5} ry={2.4} fill="#cbd5e1" />
        </g>
      </g>
    </svg>
  );
}
