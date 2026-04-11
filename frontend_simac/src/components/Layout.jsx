import { Mountain, CloudSun, Clock3, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';

function useManizalesTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('es-CO', {
          timeZone: 'America/Bogota',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function Layout({ children }) {
  const time = useManizalesTime();

  return (
    <div className="min-h-screen bg-transparent">
      <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">

          {/* ── Header ──────────────────────────────────────────── */}
          <header
            className="glass relative overflow-hidden rounded-[32px] p-7 shadow-[var(--shadow-deep)] sm:p-9"
          >
            {/* bottom gradient border */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-[#2d6a4f] via-transparent to-[#1a365d] opacity-80" />
            {/* top-right atmospheric glow */}
            <div className="pointer-events-none absolute right-0 top-0 h-full w-72 bg-[radial-gradient(ellipse_at_top_right,rgba(45,106,79,0.07),transparent_60%)]" />

            <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">

              {/* Brand */}
              <div className="flex items-start gap-5">
                {/* Logo mark */}
                <div className="flex h-[54px] w-[54px] flex-shrink-0 items-center justify-center rounded-[18px] bg-[#eef7f3] shadow-[inset_0_0_0_1px_rgba(45,106,79,0.12)]">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <path d="M14 3 L25 22 H3 Z" fill="none" stroke="#2d6a4f" strokeWidth="1.8" strokeLinejoin="round" />
                    <circle cx="14" cy="12" r="2.4" fill="#2d6a4f" />
                    <path d="M10.5 17.5 Q14 21 17.5 17.5" stroke="#2d6a4f" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                    <circle cx="21.5" cy="8.5" r="1.4" fill="#1a365d" opacity="0.45" />
                    <path d="M21.5 8.5 L18.5 11" stroke="#1a365d" strokeWidth="1" opacity="0.45" />
                  </svg>
                </div>

                <div>
                  <p className="simac-label">SIMAC</p>
                  <h1
                    className="font-display mt-2 text-[clamp(22px,3.5vw,38px)] font-bold leading-[1.12] tracking-tight text-[#1a365d]"
                  >
                    Plataforma Integrada de<br className="hidden sm:block" /> Monitoreo Ambiental
                  </h1>
                  <p className="mt-3 max-w-lg text-sm leading-7 text-[#475569]">
                    Homogeneización climática para la región de Caldas — datos de estación,
                    visualización y reportes en un mismo panel.
                  </p>
                </div>
              </div>

              {/* Weather widget */}
              <div className="rounded-[22px] border border-[#d9e2ec] bg-[#f8fbfb] px-5 py-4 shadow-[0_12px_32px_rgba(26,54,93,0.07)] xl:min-w-[195px]">
                <div className="flex items-center gap-2">
                  <CloudSun className="h-[18px] w-[18px] flex-shrink-0 text-[#2d6a4f]" />
                  <span className="text-sm font-semibold text-[#1a365d]">23 °C — Parcialmente Nublado</span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#475569]">
                  <Clock3 className="h-3.5 w-3.5 flex-shrink-0" />
                  <span>Hora local Manizales</span>
                </div>
                <p className="font-display mt-1 text-[22px] text-[#1a365d]">{time || '—'}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-[#2d6a4f]" />
                  <span className="text-xs text-[#475569]">Caldas, Colombia</span>
                </div>
              </div>

            </div>
          </header>

          {/* ── Page content ────────────────────────────────────── */}
          <div className="perspective-scene">
            <div className="depth-layer space-y-6">
              {children}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}