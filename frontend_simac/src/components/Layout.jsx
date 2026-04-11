export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-surface">
      <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 rounded-[28px] border border-surface-container bg-white/90 p-8 shadow-editorial backdrop-blur-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-secondary">SIMAC</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Plataforma de Homogenización Climática
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-on-surface-variant">
              Carga datos de estación, revisa los resultados homogenizados y explora visualizaciones claras sin distracciones.
            </p>
          </header>

          <div className="space-y-8">{children}</div>
        </div>
      </main>
    </div>
  );
}