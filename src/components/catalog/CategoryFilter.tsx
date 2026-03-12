interface CategoryFilterProps {
  value: string
  options: string[]
  onChange: (value: string) => void
}

export function CategoryFilter({ value, options, onChange }: CategoryFilterProps) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none"
    >
      {options.map((entry) => (
        <option key={entry} value={entry}>
          {entry}
        </option>
      ))}
    </select>
  )
}
