export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-ink/75">{label}</legend>
      <div className="grid gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={
              value === option.value
                ? "tap-target rounded-md bg-fairway px-3 py-3 text-left font-bold text-white"
                : "tap-target rounded-md border border-black/15 bg-white px-3 py-3 text-left font-semibold"
            }
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
