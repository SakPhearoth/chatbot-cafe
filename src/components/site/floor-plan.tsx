import type { AmenityId } from "@content/site";

const sharedTableSeats = [222, 270, 318, 366, 414, 542, 590, 638, 686, 734];
const smallTables = [250, 350, 450];
const armchairs = [688, 830];

const seats: [x: number, y: number][] = [
  ...[222, 296, 370, 444, 518, 592, 666, 740, 814].map((x): [number, number] => [x, 86]),
  ...sharedTableSeats.flatMap((x): [number, number][] => [[x, 184], [x, 292]]),
  ...smallTables.flatMap((x): [number, number][] => [[x, 362], [x, 446]]),
  ...[290, 346, 402, 458, 514].map((x): [number, number] => [x, 534]),
  ...armchairs.flatMap((x): [number, number][] => [[x - 40, 452], [x - 40, 528]]),
];

const sockets: [x: number, y: number][] = [
  [259, 47], [407, 47], [555, 47], [703, 47],
  [310, 590], [402, 590], [494, 590],
];

/** The café seen from above. The room is invented; coordinates come from the approved design. */
export function FloorPlan({ highlight }: { highlight: AmenityId }) {
  // Every highlight stays on the page so that it can fade in and out.
  const fade = (id: AmenityId, shown = "opacity-100") =>
    `transition-opacity duration-300 ${highlight === id ? shown : "opacity-0"}`;

  return (
    <svg
      role="img"
      aria-label="Floor plan of the café: window bar along the street side, counter on the left, shared tables and small tables in the middle, quiet corner at the back right, toilet at the back left with its door behind a screen wall"
      viewBox="0 0 880 620"
      className="h-auto w-full"
    >
      <defs>
        <pattern id="floor-tiles" width="32" height="32" patternUnits="userSpaceOnUse">
          <rect width="32" height="32" className="fill-paper" />
          <path d="M16 5 27 16 16 27 5 16z" fill="none" strokeWidth="1.5" className="stroke-line" />
          <path d="M0 0h4a4 4 0 0 1-4 4zM32 0v4a4 4 0 0 1-4-4zM0 32v-4a4 4 0 0 1 4 4zM32 32h-4a4 4 0 0 1 4-4z" className="fill-line" />
        </pattern>
      </defs>
      <rect x="10" y="14" width="860" height="592" fill="url(#floor-tiles)" />

      <rect x="10" y="14" width="860" height="592" className={`fill-custard ${fade("wifi", "opacity-45")}`} />
      <g className={`fill-custard ${fade("workspace")}`}>
        <rect x="184" y="20" width="664" height="86" rx="10" />
        <rect x="196" y="164" width="564" height="148" rx="10" />
        <rect x="214" y="342" width="272" height="124" rx="10" />
        <rect x="262" y="514" width="280" height="86" rx="10" />
        <rect x="606" y="384" width="256" height="214" rx="10" />
      </g>
      <rect x="14" y="474" width="196" height="128" className={`fill-custard ${fade("toilet")}`} />

      {/* Walls and doors */}
      <g fill="none" className="stroke-ink">
        <path d="M42 14H10v592h860V14H132" strokeWidth="8" />
        <path d="M42 14v66a66 66 0 0 0 88-60" strokeWidth="2" strokeDasharray="4 5" />
        <path d="M14 474h126v40M140 562v44M210 474v132" strokeWidth="6" />
        <path d="M140 514l-40 26" strokeWidth="3" />
      </g>
      <g className="fill-shutter">
        {[196, 362, 528, 694].map((x) => (
          <rect key={x} x={x} y="8" width="146" height="12" />
        ))}
      </g>

      {/* Furniture */}
      <g className="fill-crust">
        <rect x="190" y="30" width="652" height="34" rx="3" />
        <rect x="20" y="150" width="66" height="220" rx="3" />
        <rect x="200" y="200" width="236" height="76" rx="6" />
        <rect x="520" y="200" width="236" height="76" rx="6" />
        {smallTables.map((x) => (
          <rect key={x} x={x - 24} y="380" width="48" height="48" rx="5" />
        ))}
        <rect x="266" y="552" width="272" height="32" rx="4" />
        {armchairs.flatMap((x) => [452, 528].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="26" />))}
      </g>
      <rect x="28" y="160" width="50" height="76" rx="3" className="fill-glass" />
      <g strokeWidth="2.5" className="fill-paper stroke-ink">
        {seats.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="11" />
        ))}
      </g>

      <g className={fade("sockets")}>
        {sockets.map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <circle r="16" strokeWidth="2" className="fill-custard stroke-ink" />
            <path d="M2-10-6 2h5l-2 8L6-2H1z" className="fill-ink" />
          </g>
        ))}
      </g>

      <g textAnchor="middle" className="fill-ink text-[31px] font-semibold md:text-[19px]">
        <text x="518" y="136">Window bar</text>
        <text x="318" y="247" className="fill-paper">Shared tables</text>
        <text x="734" y="414">Quiet corner</text>
        <text x="20" y="400" textAnchor="start">Counter</text>
        <text x="66" y="590">Toilet</text>
        <text x="402" y="506">Back wall</text>
      </g>
    </svg>
  );
}
