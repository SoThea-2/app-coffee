export default function BrandLogo({ dark = false, size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'h-9 w-9 rounded-xl', svg: 'h-5 w-5', title: 'text-base', sub: 'text-[10px]' },
    md: { box: 'h-10 w-10 rounded-2xl', svg: 'h-6 w-6', title: 'text-lg', sub: 'text-[11px]' },
    lg: { box: 'h-16 w-16 rounded-3xl', svg: 'h-9 w-9', title: 'text-2xl', sub: 'text-xs' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`flex shrink-0 items-center justify-center shadow-card ${s.box} ${
          dark ? 'bg-cream-100 text-espresso-800' : 'bg-espresso-800 text-cream-50'
        }`}
      >
        <svg viewBox="0 0 48 48" fill="none" className={s.svg} aria-hidden="true">
          <path
            d="M11 19h22v10a11 11 0 0 1-11 11 11 11 0 0 1-11-11V19Z"
            fill="currentColor"
          />
          <path
            d="M33 22h3.5a4.5 4.5 0 1 1 0 9H33"
            stroke="#C87D4B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M17 13c0-2.5 2.5-2.5 2.5-5M24.5 13c0-2.5 2.5-2.5 2.5-5"
            stroke="#E3A978"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`font-display font-bold tracking-tight ${s.title} ${
            dark ? 'text-cream-50' : 'text-espresso-800'
          }`}
        >
          Brew &amp; Bean
        </div>
        {showTagline && (
          <div
            className={`font-medium uppercase tracking-[0.16em] ${s.sub} ${
              dark ? 'text-cream-300' : 'text-espresso-400'
            }`}
          >
            Artisan Coffee
          </div>
        )}
      </div>
    </div>
  );
}
