import { UploadCloud, ClipboardList, Sparkles, Compass } from 'lucide-react';
import { useState, useCallback } from 'react';
import Dropzone from './Dropzone';
import Chart    from './Chart';
import DataTable from './DataTable';

/* ── Step card ────────────────────────────────────────────────── */
function StepCard({ iconBg, icon: Icon, iconColor, title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-[18px] border border-[#e5ebf2] bg-white p-4 shadow-[0_8px_24px_rgba(26,54,93,0.05)]">
      <div
        className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[14px]"
        style={{ background: iconBg }}
      >
        <Icon className="h-[18px] w-[18px]" style={{ color: iconColor }} />
      </div>
      <div>
        <p className="text-sm font-semibold text-[#1a365d]">{title}</p>
        <p className="mt-1 text-xs leading-5 text-[#64748b]">{description}</p>
      </div>
    </div>
  );
}

/* ── Dashboard ────────────────────────────────────────────────── */
export default function Dashboard() {
  const [processedData, setProcessedData] = useState(null);
  const handleFileUpload = useCallback((result) => setProcessedData(result), []);

  return (
    <div className="space-y-6">

      {/* ── Top grid: Dropzone + Guide ─────────────────────── */}
      <section className="grid grid-cols-12 gap-5">

        {/* Dropzone */}
        <div className="col-span-12 lg:col-span-8">
          <Dropzone onFileUpload={handleFileUpload} />
        </div>

        {/* Right panel */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-5">

          {/* Guide card */}
          <div className="simac-card simac-card-accent flex-1 p-6">
            <div className="relative z-10">
              <div className="mb-1 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#eef7f3]">
                  <Compass className="h-4 w-4 text-[#2d6a4f]" />
                </div>
                <p className="simac-label">Guía rápida</p>
              </div>
              <h2 className="font-display mb-4 mt-1 text-[19px] font-bold text-[#1a365d]">
                Pasos para tu análisis
              </h2>
              <div className="space-y-3">
                <StepCard
                  iconBg="#eef4fb"
                  icon={UploadCloud}
                  iconColor="#1a365d"
                  title="Carga tu archivo"
                  description="Envía JSON o CSV de estación para iniciar la homogenización."
                />
                <StepCard
                  iconBg="#d8f3dc"
                  icon={ClipboardList}
                  iconColor="#2d6a4f"
                  title="Revisa resultados"
                  description="Consulta la gráfica y la tabla al completar el procesamiento."
                />
                <StepCard
                  iconBg="#fef9c3"
                  icon={Sparkles}
                  iconColor="#92400e"
                  title="Extrae conclusiones"
                  description="Identifica datos válidos y ND para evaluar la calidad del muestreo."
                />
              </div>
            </div>
          </div>

          {/* Tips card */}
          <div className="simac-card simac-card-accent p-6">
            <div className="relative z-10">
              <p className="simac-label mb-1">Consejos</p>
              <h2 className="font-display mb-4 text-[17px] font-bold text-[#1a365d]">
                Recomendaciones
              </h2>
              <div className="space-y-3">
                <div className="rounded-[14px] border-l-[3px] border-[#2d6a4f] bg-[#f0f4f8] px-4 py-3 text-xs leading-6 text-[#475569]">
                  Mantén los registros de fecha y hora alineados para una homogenización precisa.
                </div>
                <div className="rounded-[14px] border-l-[3px] border-[#b0c4d8] bg-[#f0f4f8] px-4 py-3 text-xs leading-6 text-[#475569]">
                  Los datos ND se resaltan en rojo para identificar fácilmente brechas en el monitoreo.
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── Chart + Table or empty state ────────────────────── */}
      {processedData?.results?.length > 0 ? (
        <section className="space-y-5">
          <Chart     data={processedData.results} />
          <DataTable data={processedData.results} />
        </section>
      ) : (
        <section className="rounded-[28px] border border-dashed border-[#cbd5e1] bg-white/80 px-8 py-12 text-center text-sm text-[#64748b] shadow-[0_16px_40px_rgba(26,54,93,0.05)]">
          Carga un archivo para ver la gráfica de homogenización y la tabla de resultados.
        </section>
      )}

    </div>
  );
}