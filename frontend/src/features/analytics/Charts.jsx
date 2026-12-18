import React, { useMemo, useState } from 'react';

export function ChartCard({ title, subtitle, legend, children, empty, loading }) {
  return (
    <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--cq-text)]">{title}</h3>
          {subtitle && <p className="text-xs text-[var(--cq-muted)] mt-0.5">{subtitle}</p>}
        </div>
        {legend && <div className="flex flex-wrap items-center gap-3 text-xs">{legend}</div>}
      </div>
      {loading ? (
        <div className="h-48 flex items-center justify-center text-xs text-[var(--cq-muted)]">
          Loading chart...
        </div>
      ) : empty ? (
        <div className="h-48 flex items-center justify-center text-xs text-[var(--cq-muted)] text-center px-4">
          {empty}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export function LineAreaChart({
  data = [],
  valueKey = 'value',
  labelKey = 'label',
  color = '#6366f1',
  area = false,
  unit = '',
}) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 560;
  const height = 190;
  const pad = { top: 14, right: 14, bottom: 26, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const maxVal = Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));
  const points = data.map((d, i) => {
    const x = pad.left + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = pad.top + innerH - (Number(d[valueKey] || 0) / maxVal) * innerH;
    return { x, y, val: Number(d[valueKey] || 0), label: d[labelKey] || '', raw: d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`
      : '';

  const hovered = hoverIdx !== null ? points[hoverIdx] : null;
  const tickStep = Math.max(1, Math.ceil(data.length / 6));

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible" role="img" aria-label="Trend chart">
        {[0, 0.5, 1].map((frac) => {
          const y = pad.top + innerH * (1 - frac);
          const v = Math.round(maxVal * frac);
          return (
            <g key={frac}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="var(--cq-border)" strokeDasharray="3 3" />
              <text x={pad.left - 6} y={y + 3} textAnchor="end" fontSize="10" fill="var(--cq-subtle)">
                {v}
              </text>
            </g>
          );
        })}

        {area && areaPath && <path d={areaPath} fill={color} fillOpacity="0.18" />}
        {linePath && <path d={linePath} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}

        {points.map((p, i) => (
          <g key={i}>
            {i % tickStep === 0 && (
              <text x={p.x} y={height - 6} textAnchor="middle" fontSize="10" fill="var(--cq-subtle)">
                {p.label}
              </text>
            )}
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIdx === i ? 5 : 2.5}
              fill={color}
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => setHoverIdx(i === hoverIdx ? null : i)}
            />
          </g>
        ))}
      </svg>
      {hovered && (
        <div className="mt-1 text-xs text-[var(--cq-muted)] flex items-center justify-between px-1">
          <span>{hovered.raw.dateKey || hovered.label}</span>
          <span className="font-semibold text-[var(--cq-text)]">
            {hovered.val}
            {unit}
          </span>
        </div>
      )}
    </div>
  );
}

export function BarChart({
  data = [],
  series = [{ key: 'value', label: 'Value', color: '#6366f1' }],
  labelKey = 'label',
  unit = '',
}) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 560;
  const height = 190;
  const pad = { top: 14, right: 14, bottom: 26, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => series.map((s) => Number(d[s.key] || 0)))
  );
  const groupW = data.length > 0 ? innerW / data.length : innerW;
  const barW = Math.max(6, Math.min(26, (groupW * 0.72) / series.length));

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible" role="img" aria-label="Bar chart">
        {[0, 0.5, 1].map((frac) => {
          const y = pad.top + innerH * (1 - frac);
          return (
            <g key={frac}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="var(--cq-border)" strokeDasharray="3 3" />
              <text x={pad.left - 6} y={y + 3} textAnchor="end" fontSize="10" fill="var(--cq-subtle)">
                {Math.round(maxVal * frac)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const groupX = pad.left + i * groupW + groupW / 2;
          const totalBarsW = series.length * barW + (series.length - 1) * 3;
          const startX = groupX - totalBarsW / 2;

          return (
            <g
              key={i}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => setHoverIdx(hoverIdx === i ? null : i)}
              className="cursor-pointer"
            >
              {series.map((s, si) => {
                const val = Number(d[s.key] || 0);
                const h = (val / maxVal) * innerH;
                const x = startX + si * (barW + 3);
                const y = pad.top + innerH - h;
                return (
                  <rect
                    key={s.key}
                    x={x}
                    y={y}
                    width={barW}
                    height={Math.max(0, h)}
                    rx="3"
                    fill={s.color}
                    fillOpacity={hoverIdx === null || hoverIdx === i ? 0.92 : 0.45}
                  />
                );
              })}
              <text x={groupX} y={height - 6} textAnchor="middle" fontSize="10" fill="var(--cq-subtle)">
                {String(d[labelKey] || '').slice(0, 10)}
              </text>
            </g>
          );
        })}
      </svg>
      {hoverIdx !== null && data[hoverIdx] && (
        <div className="mt-1 text-xs text-[var(--cq-muted)] flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="font-medium text-[var(--cq-text)]">{data[hoverIdx][labelKey]}</span>
          <div className="flex items-center gap-3">
            {series.map((s) => (
              <span key={s.key}>
                {s.label}: <strong className="text-[var(--cq-text)]">{data[hoverIdx][s.key] || 0}{unit}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function DonutChart({ items = [] }) {
  const total = items.reduce((a, b) => a + Number(b.value || 0), 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
      <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0" role="img" aria-label="Distribution chart">
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--cq-secondary)" strokeWidth="18" />
        {total > 0 &&
          items.map((item) => {
            const val = Number(item.value || 0);
            const dash = (val / total) * c;
            const segOffset = offset;
            offset += dash;
            return (
              <circle
                key={item.label}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={item.color}
                strokeWidth="18"
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-segOffset}
                transform="rotate(-90 70 70)"
              />
            );
          })}
        <text x="70" y="68" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--cq-text)">
          {total}
        </text>
        <text x="70" y="84" textAnchor="middle" fontSize="10" fill="var(--cq-muted)">
          Total
        </text>
      </svg>
      <div className="space-y-2 min-w-[130px]">
        {items.map((item) => {
          const pct = total > 0 ? Math.round((Number(item.value || 0) / total) * 100) : 0;
          return (
            <div key={item.label} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-2 text-[var(--cq-text)]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </span>
              <span className="text-[var(--cq-muted)] font-medium">
                {item.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SkillRadarChart({ branches = [] }) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 84;
  const count = branches.length || 6;
  const maxXP = Math.max(100, ...branches.map((b) => Number(b.xp || 0)));

  const pointFor = (idx, ratio) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const dataPoints = branches.map((b, i) => pointFor(i, Math.max(0.08, (b.xp || 0) / maxXP)));
  const poly = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[270px] mx-auto" role="img" aria-label="Skill radar chart">
      {[0.25, 0.5, 0.75, 1].map((ring) => {
        const ringPts = branches
          .map((_, i) => {
            const p = pointFor(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return <polygon key={ring} points={ringPts} fill="none" stroke="var(--cq-border)" strokeWidth="1" />;
      })}

      {branches.map((b, i) => {
        const outer = pointFor(i, 1);
        const labelPt = pointFor(i, 1.24);
        return (
          <g key={b.branch}>
            <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="var(--cq-border)" strokeWidth="1" />
            <text
              x={labelPt.x}
              y={labelPt.y + 3}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="var(--cq-text)"
            >
              {b.label}
            </text>
          </g>
        );
      })}

      {poly && (
        <polygon
          points={poly}
          fill="#6366f1"
          fillOpacity="0.25"
          stroke="#6366f1"
          strokeWidth="2"
        />
      )}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#6366f1" />
      ))}
    </svg>
  );
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function ContributionHeatmap({ days = [], currentStreak = 0, longestStreak = 0 }) {
  const [selected, setSelected] = useState(null);

  const weeks = useMemo(() => {
    if (!days.length) return [];
    const cols = [];
    let current = new Array(days[0].dayOfWeek).fill(null);
    for (const d of days) {
      current.push(d);
      if (current.length === 7) {
        cols.push(current);
        current = [];
      }
    }
    if (current.length > 0) {
      while (current.length < 7) current.push(null);
      cols.push(current);
    }
    return cols;
  }, [days]);

  const monthMarkers = useMemo(() => {
    const markers = [];
    let lastMonth = -1;
    weeks.forEach((week, colIdx) => {
      const firstValid = week.find(Boolean);
      if (firstValid && firstValid.month !== lastMonth) {
        markers.push({ colIdx, label: MONTH_NAMES[firstValid.month] });
        lastMonth = firstValid.month;
      }
    });
    return markers;
  }, [weeks]);

  const cellColor = (count) => {
    if (!count) return 'bg-[var(--cq-secondary)]';
    if (count === 1) return 'bg-emerald-500/30';
    if (count <= 3) return 'bg-emerald-500/55';
    if (count <= 5) return 'bg-emerald-500/80';
    return 'bg-emerald-500';
  };

  const totalActivities = days.reduce((a, b) => a + Number(b.count || 0), 0);

  return (
    <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--cq-text)]">
            365-Day Academic Contribution Heatmap
          </h3>
          <p className="text-xs text-[var(--cq-muted)]">
            {totalActivities} genuine academic activities logged in the past year
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="text-[var(--cq-muted)]">
            Current streak: <strong className="text-[var(--cq-text)]">{currentStreak}d</strong>
          </span>
          <span className="text-[var(--cq-muted)]">
            Longest streak: <strong className="text-[var(--cq-text)]">{longestStreak}d</strong>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-max">
          <div className="flex text-[10px] text-[var(--cq-subtle)] mb-1 h-4 relative">
            {monthMarkers.map((m) => (
              <span
                key={`${m.colIdx}-${m.label}`}
                style={{ position: 'absolute', left: `${m.colIdx * 14}px` }}
              >
                {m.label}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map((day, di) =>
                  day ? (
                    <button
                      key={day.dateKey}
                      type="button"
                      onMouseEnter={() => setSelected(day)}
                      onClick={() => setSelected(day)}
                      title={`${day.dateKey}: ${day.count} activities`}
                      className={`w-[11px] h-[11px] rounded-[2px] ${cellColor(day.count)} transition-transform hover:scale-125`}
                      aria-label={`${day.dateKey}: ${day.count} activities`}
                    />
                  ) : (
                    <span key={`empty-${wi}-${di}`} className="w-[11px] h-[11px]" />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--cq-muted)]">
        <div>
          {selected ? (
            <span>
              <strong className="text-[var(--cq-text)]">{selected.dateKey}</strong>: {selected.count}{' '}
              activities ({selected.quests} quests, {selected.focusMinutes}m focus, {selected.xp} XP)
            </span>
          ) : (
            <span>Hover or tap any square to inspect daily activity.</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {[0, 1, 2, 4, 6].map((n) => (
            <span key={n} className={`w-2.5 h-2.5 rounded-[2px] ${cellColor(n)}`} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
