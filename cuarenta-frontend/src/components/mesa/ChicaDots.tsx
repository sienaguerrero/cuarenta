export function ChicaDots({ won, label }: { won: number; label: string }) {
  return (
    <span className="seat__chicas" aria-label={`${label}: ${won}`}>
      {[0, 1].map((i) => (
        <span key={i} className={`chica-dot${i < won ? " chica-dot--won" : ""}`} />
      ))}
    </span>
  );
}
