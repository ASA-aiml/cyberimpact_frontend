"use client";
import React, { useMemo } from 'react';

interface AreaChartProps {
    data: number[];
    width?: number | string;
    height?: number | string;
    color?: string; // Hex color
    gradientFrom?: string;
    gradientTo?: string;
    label?: string;
    value?: string;
}

export default function AreaChart({
    data,
    width = "100%",
    height = 120,
    color = "#3B82F6",
    gradientFrom = "#3B82F6",
    gradientTo = "#1D4ED8",
    label,
    value
}: AreaChartProps) {
    // 1. Normalize data to fit in viewbox 0,0 to 100,100
    const points = useMemo(() => {
        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min || 1;

        return data.map((d, i) => {
            const x = (i / (data.length - 1)) * 100;
            const y = 100 - ((d - min) / range) * 80 - 10; // keep some padding
            return [x, y];
        });
    }, [data]);

    // 2. Generate SVG Path (simple spline or straight lines for now, let's do Catmull-Rom or simple bezier later if needed, for now straight lines with smoothing usually looks ok if dense, but let's try robust smoothing)
    // Simple smoothing strategy: Control points
    const pathD = useMemo(() => {
        if (points.length < 2) return "";

        // Simple bezier curve through points
        const command = (point: number[], i: number, a: number[][]) => {
            if (i === 0) return `M ${point[0]},${point[1]}`;

            const [x, y] = point;
            const prevPoint = a[i - 1];
            if (!prevPoint) return ""; // Should not happen due to i=0 check but keeps TS happy
            const [px, py] = prevPoint;

            // Validate all values are defined and not NaN
            if (x === undefined || y === undefined || px === undefined || py === undefined ||
                isNaN(x) || isNaN(y) || isNaN(px) || isNaN(py)) {
                return "";
            }

            // To make it look like the reference (smooth sine-like), we can use cubic bezier 
            // M p0 C cp1 cp2 p1

            const cp1x = px + (x - px) / 2;
            const cp1y = py;
            const cp2x = px + (x - px) / 2;
            const cp2y = y;

            return `C ${cp1x},${cp1y} ${cp2x},${cp2y} ${x},${y}`;
        };

        const d = points.reduce((acc, point, i, a) => acc + command(point, i, a), "");
        return d;
    }, [points]);

    const areaD = `${pathD} L 100,100 L 0,100 Z`;
    const id = useMemo(() => Math.random().toString(36).substr(2, 9), []);

    return (
        <div className="relative rounded-2xl bg-[#1e2025] p-5 shadow-lg border border-gray-800/50 overflow-hidden">
            {/* Text Overlay */}
            <div className="relative z-10 mb-4">
                {label && <p className="text-sm font-medium text-gray-400">{label}</p>}
                {value && <h3 className="text-2xl font-bold text-white mt-1">{value}</h3>}
            </div>

            {/* Chart */}
            <div className="overflow-hidden" style={{ width: typeof width === 'number' ? `${width}px` : width, height: typeof height === 'number' ? `${height}px` : height }}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                    <defs>
                        <linearGradient id={`grad-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={gradientFrom} stopOpacity="0.4" />
                            <stop offset="100%" stopColor={gradientTo} stopOpacity="0.0" />
                        </linearGradient>
                    </defs>

                    {/* Area Fill */}
                    <path d={areaD} fill={`url(#grad-${id})`} />

                    {/* Stroke Line */}
                    <path d={pathD} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

                    {/* Optional: Add a dot at the end */}
                    {points.length > 0 && points[points.length - 1] &&
                        !isNaN(points[points.length - 1]![0] as number) &&
                        !isNaN(points[points.length - 1]![1] as number) && (
                            <circle
                                cx={points[points.length - 1]![0] as number}
                                cy={points[points.length - 1]![1] as number}
                                r="4"
                                fill="#1f2937"
                                stroke={color}
                                strokeWidth="2"
                                vectorEffect="non-scaling-stroke"
                            />
                        )}

                </svg>
            </div>
        </div>
    );
}
