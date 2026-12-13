import React, { useMemo } from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const COLORS = ['#D6B370', '#F5F3EE', '#E5C98E', '#6BB896', '#C89D7C', '#B58E4A'];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${(i * 2.4 + (i % 7) * 1.1) % 98}%`,
        delay: `${(i % 9) * 0.08}s`,
        size: 7 + (i % 6) * 2,
        color: COLORS[i % COLORS.length],
        rounded: i % 3 === 0,
      })),
    []
  );

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.rounded ? p.size : p.size * 1.6}px`,
            backgroundColor: p.color,
            borderRadius: p.rounded ? '9999px' : '3px',
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};
