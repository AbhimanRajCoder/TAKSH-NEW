"use client";

interface VoxelBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
  top?: string;
  front?: string;
  side?: string;
}

// True 3-face shaded Minecraft-style voxel block group
function VoxelCluster({
  blocks,
  width,
  height,
  className = "",
}: {
  blocks: VoxelBlock[];
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={`pointer-events-none select-none overflow-visible ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {blocks.map((b, i) => {
        const topColor = b.top ?? "#FFFFFF";
        const frontColor = b.front ?? "#DCECF3";
        const sideColor = b.side ?? "#A9CAD9";
        const dx = b.d;
        const dy = Math.round(b.d * 0.55);
        return (
          <g key={i}>
            {/* Top face */}
            <polygon
              points={`${b.x},${b.y} ${b.x + dx},${b.y - dy} ${b.x + b.w + dx},${b.y - dy} ${b.x + b.w},${b.y}`}
              fill={topColor}
            />
            {/* Right side face */}
            <polygon
              points={`${b.x + b.w},${b.y} ${b.x + b.w + dx},${b.y - dy} ${b.x + b.w + dx},${b.y + b.h - dy} ${b.x + b.w},${b.y + b.h}`}
              fill={sideColor}
            />
            {/* Front face */}
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={frontColor} />
            {/* Subtle pixel edge highlight */}
            <line
              x1={b.x}
              y1={b.y + 0.5}
              x2={b.x + b.w}
              y2={b.y + 0.5}
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
          </g>
        );
      })}
    </svg>
  );
}

// Detailed multi-block Minecraft spruce tree with snow dust
function VoxelSpruce({ scale = 1, className = "" }: { scale?: number; className?: string }) {
  const blocks: VoxelBlock[] = [
    // Trunk
    { x: 32, y: 84, w: 16, h: 28, d: 8, top: "#5A4234", front: "#4A3428", side: "#312119" },
    // Tier 1 (bottom needles + snow)
    { x: 8, y: 66, w: 64, h: 18, d: 12, top: "#EBF5F9", front: "#2D5F6E", side: "#1D424D" },
    { x: 16, y: 60, w: 48, h: 8, d: 10, top: "#FFFFFF", front: "#CFE4EE", side: "#9FC1D1" },
    // Tier 2 (mid needles + snow)
    { x: 16, y: 42, w: 48, h: 18, d: 10, top: "#EBF5F9", front: "#357082", side: "#214C59" },
    { x: 22, y: 36, w: 36, h: 8, d: 9, top: "#FFFFFF", front: "#D5E8F1", side: "#A7C8D8" },
    // Tier 3 (upper needles + snow)
    { x: 24, y: 20, w: 32, h: 16, d: 8, top: "#EBF5F9", front: "#3F8296", side: "#285866" },
    { x: 30, y: 12, w: 20, h: 10, d: 7, top: "#FFFFFF", front: "#D9ECF4", side: "#AACBDA" },
    // Crown tip
    { x: 34, y: 4, w: 12, h: 8, d: 5, top: "#FFFFFF", front: "#4A93A8", side: "#2E6676" },
  ];
  return (
    <div style={{ transform: `scale(${scale})`, transformOrigin: "bottom center" }} className={className}>
      <VoxelCluster blocks={blocks} width={96} height={116} />
    </div>
  );
}

// Floating mini Minecraft ice island with stalactites & snow cap
function VoxelIceIsland({ scale = 1, className = "" }: { scale?: number; className?: string }) {
  const blocks: VoxelBlock[] = [
    // Hanging ice stalactites
    { x: 34, y: 44, w: 10, h: 18, d: 6, top: "#A6E2F5", front: "#79C5DF", side: "#519AB5" },
    { x: 18, y: 38, w: 12, h: 12, d: 6, top: "#A6E2F5", front: "#88CDE6", side: "#5FA5BF" },
    { x: 52, y: 36, w: 12, h: 10, d: 6, top: "#A6E2F5", front: "#7BC7E1", side: "#4F95B0" },
    // Stone/ice underbelly
    { x: 12, y: 22, w: 58, h: 16, d: 12, top: "#6A8FA6", front: "#4A6E85", side: "#2E4B5E" },
    // Top snow cap
    { x: 6, y: 12, w: 70, h: 12, d: 14, top: "#FFFFFF", front: "#D9ECF4", side: "#A7C8D8" },
    // Tiny ice crystal block sitting on top
    { x: 24, y: 2, w: 12, h: 10, d: 6, top: "#E0F8FF", front: "#9CE3FA", side: "#68BCD9" },
  ];
  return (
    <div style={{ transform: `scale(${scale})`, transformOrigin: "center" }} className={className}>
      <VoxelCluster blocks={blocks} width={96} height={68} />
    </div>
  );
}

// Multi-tier 3D shaded Minecraft cloud
const CLOUD_WIDE: VoxelBlock[] = [
  { x: 0, y: 30, w: 148, h: 16, d: 18, top: "#F8FCFE", front: "#DCECF3", side: "#B2D1DF" },
  { x: 16, y: 14, w: 96, h: 16, d: 16, top: "#FFFFFF", front: "#E6F3F8", side: "#BDD9E6" },
  { x: 42, y: 2, w: 48, h: 12, d: 12, top: "#FFFFFF", front: "#EDF6FA", side: "#C8E0EC" },
  { x: 112, y: 20, w: 32, h: 12, d: 12, top: "#F8FCFE", front: "#E1F0F6", side: "#B9D6E3" },
];

const CLOUD_TALL: VoxelBlock[] = [
  { x: 0, y: 32, w: 112, h: 16, d: 16, top: "#F6FBFE", front: "#D8EAF2", side: "#ADCDDC" },
  { x: 14, y: 16, w: 80, h: 16, d: 14, top: "#FFFFFF", front: "#E4F2F8", side: "#BBD8E5" },
  { x: 30, y: 2, w: 44, h: 14, d: 12, top: "#FFFFFF", front: "#ECF6FA", side: "#C6DFE9" },
];

const CLOUD_SMALL: VoxelBlock[] = [
  { x: 0, y: 18, w: 78, h: 14, d: 14, top: "#F8FCFE", front: "#DDEDF4", side: "#B4D2E0" },
  { x: 16, y: 6, w: 42, h: 12, d: 12, top: "#FFFFFF", front: "#E8F4F9", side: "#C0DBE7" },
];

const SNOW_PIXELS = [
  { top: "14%", left: "18%", size: 5, op: 0.7 },
  { top: "24%", left: "34%", size: 4, op: 0.55 },
  { top: "32%", left: "62%", size: 6, op: 0.65 },
  { top: "48%", left: "22%", size: 4, op: 0.5 },
  { top: "54%", left: "78%", size: 5, op: 0.6 },
  { top: "68%", left: "44%", size: 4, op: 0.55 },
  { top: "76%", left: "86%", size: 6, op: 0.5 },
  { top: "20%", left: "84%", size: 4, op: 0.65 },
  { top: "42%", left: "9%", size: 5, op: 0.55 },
  { top: "60%", left: "58%", size: 4, op: 0.45 },
];

export function VoxelSky() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {/* Distant 3D Voxel Clouds (drifting softly) */}
      <div className="absolute top-[11%] left-[3%] animate-voxel-drift-slow opacity-95">
        <VoxelCluster blocks={CLOUD_WIDE} width={175} height={58} />
      </div>
      <div className="absolute top-[9%] left-[44%] animate-voxel-drift-med opacity-85">
        <VoxelCluster blocks={CLOUD_TALL} width={140} height={56} />
      </div>
      <div className="absolute top-[18%] right-[3%] animate-voxel-drift-slow opacity-88">
        <VoxelCluster blocks={CLOUD_SMALL} width={104} height={42} />
      </div>
      <div className="absolute top-[42%] left-[1%] animate-voxel-drift-med opacity-65">
        <VoxelCluster blocks={CLOUD_SMALL} width={104} height={42} />
      </div>
      <div className="absolute top-[36%] right-[12%] animate-voxel-drift-slow opacity-55">
        <VoxelCluster blocks={CLOUD_TALL} width={120} height={52} />
      </div>

      {/* Floating Mini Ice Islands */}
      <div className="hidden sm:block absolute top-[28%] left-[36%] animate-voxel-drift-med opacity-85">
        <VoxelIceIsland scale={0.78} />
      </div>
      <div className="hidden md:block absolute top-[64%] right-[4%] animate-voxel-drift-slow opacity-80">
        <VoxelIceIsland scale={0.92} />
      </div>

      {/* Pixel Snow Squares */}
      {SNOW_PIXELS.map((s, idx) => (
        <div
          key={idx}
          className="absolute bg-[#FFFFFF] border-b border-r border-[#A9CAD9]"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            opacity: s.op,
          }}
        />
      ))}

      {/* Stepped Snow-Capped Minecraft Mountain Range along Bottom Horizon */}
      <div className="absolute inset-x-0 bottom-0 h-36 flex items-end overflow-hidden opacity-80">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Back Mountain Ridge (deep frost) */}
          <path
            d="M0 160 V110 H60 V90 H120 V68 H190 V48 H260 V68 H320 V96 H410 V80 H480 V58 H560 V38 H630 V58 H700 V88 H790 V72 H860 V52 H930 V72 H1020 V98 H1110 V64 H1180 V44 H1260 V64 H1340 V88 H1440 V160 Z"
            fill="#95BDD0"
          />
          {/* Snow caps on back ridge */}
          <path
            d="M190 48 H260 V60 H225 V56 H190 Z M560 38 H630 V52 H595 V48 H560 Z M860 52 H930 V64 H895 V60 H860 Z M1180 44 H1260 V58 H1220 V52 H1180 Z"
            fill="#EEF6FA"
          />
          {/* Front Stepped Voxel Terrain */}
          <path
            d="M0 160 V126 H48 V116 H112 V106 H176 V116 H256 V128 H352 V118 H432 V108 H528 V118 H624 V130 H736 V114 H816 V104 H912 V114 H1008 V126 H1120 V112 H1216 V102 H1312 V112 H1440 V126 V160 Z"
            fill="#B7D7E5"
          />
          {/* Snow grass top layer */}
          <path
            d="M0 126 H48 V116 H112 V106 H176 V116 H256 V128 H352 V118 H432 V108 H528 V118 H624 V130 H736 V114 H816 V104 H912 V114 H1008 V126 H1120 V112 H1216 V102 H1312 V112 H1440 V126 V134 H1312 V120 H1216 V110 H1120 V120 H1008 V134 H912 V122 H816 V112 H736 V122 H624 V138 H528 V126 H432 V116 H352 V126 H256 V136 H176 V124 H112 V114 H48 V134 H0 Z"
            fill="#F1F8FB"
          />
        </svg>
      </div>

      {/* Detailed Minecraft Spruce Trees flanking the bottom edges */}
      <div className="hidden sm:block absolute bottom-2 left-2 opacity-90">
        <VoxelSpruce scale={0.95} />
      </div>
      <div className="hidden lg:block absolute bottom-0 left-[8%] opacity-75">
        <VoxelSpruce scale={0.68} />
      </div>
      <div className="hidden sm:block absolute bottom-2 right-4 opacity-90">
        <VoxelSpruce scale={0.9} />
      </div>
      <div className="hidden lg:block absolute bottom-0 right-[10%] opacity-75">
        <VoxelSpruce scale={0.62} />
      </div>
    </div>
  );
}
