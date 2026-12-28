export default function Pagination({ count, page, pageSize = 6, onChange }) {
  const totalHalaman = Math.max(1, Math.ceil((count ?? 0) / pageSize))
  if (totalHalaman <= 1) return null

  const halaman = []
  for (let i = 1; i <= totalHalaman; i += 1) halaman.push(i)

  return (
    <nav
      className="mt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-lg"
      aria-label="Navigasi halaman"
    >
      <span className="font-body text-body-sm text-on-surface-variant">
        Halaman {page} dari {totalHalaman}
      </span>
      <div className="flex items-center gap-gutter-xs">
        <button
          type="button"
          className="rounded border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-on-surface-variant transition-all duration-hover ease-smooth hover:border-primary hover:bg-surface-container hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Sebelumnya
        </button>
        {halaman.map((n) => (
          <button
            key={n}
            type="button"
            className={`rounded px-gutter-md py-gutter-xs font-label text-label-md transition-all duration-hover ease-smooth ${
              n === page ? 'bg-primary text-on-primary shadow-lift-sm' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-primary'
            }`}
            aria-current={n === page ? 'page' : undefined}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="rounded border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-on-surface-variant transition-all duration-hover ease-smooth hover:border-primary hover:bg-surface-container hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
          disabled={page >= totalHalaman}
          onClick={() => onChange(page + 1)}
        >
          Berikutnya
        </button>
      </div>
    </nav>
  )
}