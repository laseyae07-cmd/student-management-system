// Decoration for the login panel: rows of marks, like a class register.
// The pattern is fixed (calculated, not random), so it looks the same on every visit.
const ROWS = 7;
const COLUMNS = 14;

function markStyle(row: number, column: number) {
  const value = (row * 7 + column * 5 + row * column) % 13;
  if (value === 0) return "bg-marigold-400";
  if (value < 5) return "bg-white/35";
  if (value < 9) return "bg-white/15";
  return "bg-white/5";
}

export function RegisterMotif() {
  return (
    <div aria-hidden className="grid w-fit gap-1.5" style={{ gridTemplateColumns: `repeat(${COLUMNS}, 0.875rem)` }}>
      {Array.from({ length: ROWS * COLUMNS }, (_, i) => (
        <span key={i} className={`size-3.5 rounded-[3px] ${markStyle(Math.floor(i / COLUMNS), i % COLUMNS)}`} />
      ))}
    </div>
  );
}
