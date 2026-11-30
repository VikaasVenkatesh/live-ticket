export function PageHeader({ title, subtitle, right }: { title: React.ReactNode; subtitle?: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[480px] items-center gap-3 px-5 pt-[max(env(safe-area-inset-top),14px)] pb-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold tracking-tight text-fg">{title}</h1>
          {subtitle && <p className="text-xs text-fg-3">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  );
}
