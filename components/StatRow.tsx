export function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between border-b border-black/10 py-3 last:border-0">
      <span>{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}
