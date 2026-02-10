import React from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    trend?: string;
    trendUp?: boolean;
    variant?: 'pink' | 'blue' | 'purple' | 'cyan';
    icon?: React.ReactNode;
}

const variants = {
    pink: {
        bg: 'bg-gradient-to-br from-[#FF6B6B] to-[#EE5253]', // Salmon/Pink
        shadow: 'shadow-red-500/20',
    },
    blue: {
        bg: 'bg-gradient-to-br from-[#4834d4] to-[#686de0]', // Deep Blur / Purpleish
        shadow: 'shadow-indigo-500/20',
    },
    purple: {
        bg: 'bg-gradient-to-br from-[#be2edd] to-[#e056fd]', // Magenta/Purple
        shadow: 'shadow-purple-500/20',
    },
    cyan: {
        bg: 'bg-gradient-to-br from-[#0abde3] to-[#48dbfb]', // Cyan
        shadow: 'shadow-cyan-500/20',
    },
};

export default function StatCard({ title, value, subValue, trend, trendUp, variant = 'blue', icon }: StatCardProps) {
    const theme = variants[variant];

    return (
        <div className={`relative overflow-hidden rounded-3xl p-6 text-white ${theme.bg} ${theme.shadow} shadow-xl transition-transform hover:scale-[1.02]`}>
            {/* Background Texture/Shape */}
            <div className="absolute right-[-20%] top-[-20%] h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute left-[-10%] bottom-[-10%] h-20 w-20 rounded-full bg-black/10 blur-xl" />

            <div className="relative z-10 flex flex-col justify-between h-full min-h-[140px]">
                <div className="flex justify-between items-start">
                    <div className="p-2.5 rounded-xl bg-white/20 backdrop-blur-sm">
                        {icon || <span className="text-xl">📊</span>}
                    </div>
                </div>

                <div className="mt-4">
                    <p className="text-sm font-medium text-white/80">{title}</p>
                    <div className="flex items-end gap-3 mt-1">
                        <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
                        {trend && (
                            <span className="text-sm font-medium bg-white/20 px-2 py-0.5 rounded-lg mb-1">
                                {trendUp ? '+' : ''}{trend}
                            </span>
                        )}
                    </div>
                    {subValue && <p className="text-xs text-white/70 mt-1">{subValue}</p>}
                </div>
            </div>
        </div>
    );
}
