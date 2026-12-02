export function Donut({ parts, colors, big, sub }: { parts: number[]; colors: string[]; big: string; sub: string }) {
  const total = parts.reduce((a, b) => a + b, 0) || 1;
  let a = 0;
  const bg = `conic-gradient(${parts.map((p, i) => {
    const seg = `${colors[i % colors.length]} ${a}% ${a + (p / total) * 100}%`;
    a += (p / total) * 100;
    return seg;
  }).join(',')})`;
  return (
    <div className="donut grid h-[130px] w-[130px] shrink-0 place-items-center rounded-full" style={{ background: bg }}>
      <div className="grid h-[84px] w-[84px] place-items-center rounded-full bg-surface text-center text-lg font-bold leading-tight transition-colors">
        <span>{big}<small className="block text-[11px] font-normal text-muted">{sub}</small></span>
      </div>
    </div>
  );
}
