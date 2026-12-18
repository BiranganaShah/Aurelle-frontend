import { useState } from "react";
import { formatMoney } from "../../utils/format";

interface Day {
    date: string;
    total: number;
}

const W = 640;
const H = 260;
const PAD = { left: 44, right: 12, top: 14, bottom: 28 };

// round the top of the chart to a friendly number (e.g. 3,250 -> 4,000) and give 4 steps
const niceMax = (value: number) => {
    const step = 10 ** Math.floor(Math.log10(value / 4 || 1));
    const unit = [1, 2, 2.5, 5, 10].map((m) => m * step).find((s) => s * 4 >= value) ?? step * 10;
    return unit * 4;
};

const axisLabel = (value: number) => (value >= 1000 ? `${+(value / 1000).toFixed(1)}k` : String(Math.round(value)));
const dayText = (date: string, long = false) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(long ? { year: "numeric" } : {}), timeZone: "UTC" });

// Soft curve through the points (the curve never goes above or below the points)
const curve = (points: [number, number][]) =>
    points.reduce((path, [x, y], i) => {
        if (i === 0) return `M${x},${y}`;
        const [px, py] = points[i - 1];
        const mid = (px + x) / 2;
        return `${path} C${mid},${py} ${mid},${y} ${x},${y}`;
    }, "");

// Sales of every day: this period (filled line) against the period before (light line)
const SalesChart = ({ current, previous }: { current: Day[]; previous: Day[] }) => {
    const [hover, setHover] = useState<number | null>(null);

    const count = current.length;
    const max = niceMax(Math.max(...current.map((d) => d.total), ...previous.map((d) => d.total), 4));
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const x = (i: number) => PAD.left + (count > 1 ? (i / (count - 1)) * innerW : innerW / 2);
    const y = (value: number) => PAD.top + innerH - (value / max) * innerH;

    const line = (days: Day[]) => days.map((d, i): [number, number] => [x(i), y(d.total)]);
    const now = line(current);
    const before = line(previous);
    const area = `${curve(now)} L${x(count - 1)},${y(0)} L${x(0)},${y(0)} Z`;

    const ticks = [0, 1, 2, 3, 4].map((n) => (max / 4) * n);
    const every = Math.max(Math.ceil(count / 6), 1);

    const move = (e: React.MouseEvent<SVGSVGElement>) => {
        const box = e.currentTarget.getBoundingClientRect();
        const svgX = ((e.clientX - box.left) / box.width) * W;
        setHover(Math.min(Math.max(Math.round(((svgX - PAD.left) / innerW) * (count - 1)), 0), count - 1));
    };

    const total = current.reduce((sum, d) => sum + d.total, 0);
    const active = hover === null ? null : current[hover];

    return (
        <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sales of the last ${count} days: ${formatMoney(total)}`} className="block w-full" onMouseMove={move} onMouseLeave={() => setHover(null)}>
                <defs>
                    <linearGradient id="sales-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#B76E79" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#B76E79" stopOpacity="0.02" />
                    </linearGradient>
                </defs>

                {ticks.map((t) => (
                    <g key={t}>
                        <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#EEE3DA" />
                        <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#766D66">{axisLabel(t)}</text>
                    </g>
                ))}

                {current.map((d, i) =>
                    i % every === 0 ? (
                        <text key={d.date} x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" fill="#766D66">{dayText(d.date)}</text>
                    ) : null
                )}

                <path d={area} fill="url(#sales-fill)" />
                <path d={curve(before)} fill="none" stroke="#E3C7CA" strokeWidth="2" />
                <path d={curve(now)} fill="none" stroke="#B76E79" strokeWidth="2.5" strokeLinecap="round" />

                {hover !== null && (
                    <g>
                        <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} stroke="#B76E79" strokeDasharray="3 3" />
                        <circle cx={x(hover)} cy={y(current[hover].total)} r="5" fill="#B76E79" stroke="#fff" strokeWidth="2" />
                    </g>
                )}
            </svg>

            {active && hover !== null && (
                <div className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-[#E3D5CA] bg-white px-3 py-2 text-xs shadow-md" style={{ left: `${Math.min(Math.max((x(hover) / W) * 100, 12), 88)}%` }}>
                    <p className="text-sm font-semibold">{formatMoney(active.total)}</p>
                    <p className="text-[#766D66]">{dayText(active.date, true)}</p>
                    {previous[hover] && <p className="mt-1 text-[#766D66]">Before: {formatMoney(previous[hover].total)}</p>}
                </div>
            )}
        </div>
    );
};

export default SalesChart;
