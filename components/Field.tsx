export function Field({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-ink/75">{label}</span>
      {children}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="tap-target w-full rounded-md border border-black/15 bg-white px-3 text-base outline-none focus:border-fairway focus:ring-2 focus:ring-fairway/20"
    />
  );
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="tap-target w-full rounded-md border border-black/15 bg-white px-3 text-base outline-none focus:border-fairway focus:ring-2 focus:ring-fairway/20"
    />
  );
}
