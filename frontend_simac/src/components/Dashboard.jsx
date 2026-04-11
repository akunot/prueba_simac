import { useState, useCallback } from 'react';
import Dropzone from './Dropzone';
import Chart from './Chart';
import DataTable from './DataTable';

export default function Dashboard() {
  const [processedData, setProcessedData] = useState(null);

  const handleFileUpload = useCallback((result) => {
    setProcessedData(result);
  }, []);

  return (
    <>
      <section className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8">
          <Dropzone onFileUpload={handleFileUpload} />
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="rounded-[28px] border border-surface-container bg-white p-6 shadow-editorial">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-secondary">Guía rápida</p>
            <h2 className="mt-3 text-xl font-bold text-primary">Proceso simplificado</h2>
            <p className="mt-3 text-sm leading-6 text-on-surface-variant">
              Arrastra tu archivo JSON o CSV, espera a que termine el procesamiento y revisa los resultados en la gráfica y la tabla detallada.
            </p>
          </div>
          <div className="rounded-[28px] border border-surface-container bg-white p-6 shadow-editorial">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-secondary">Consejos</p>
            <ul className="mt-3 space-y-3 text-sm text-on-surface-variant">
              <li>• Formatos admitidos: JSON y CSV.</li>
              <li>• El archivo debe contener registros por estación.</li>
              <li>• La tabla mostrará fechas, horas y valores homogenizados.</li>
            </ul>
          </div>
        </div>
      </section>

      {processedData?.results && processedData.results.length > 0 ? (
        <section className="space-y-6">
          <Chart data={processedData.results} />
          <DataTable data={processedData.results} />
        </section>
      ) : (
        <section className="rounded-[28px] border border-dashed border-surface-container bg-white/70 p-8 text-center text-sm text-on-surface-variant shadow-editorial">
          Carga un archivo para ver la grafica de homogenización y la tabla de resultados.
        </section>
      )}
    </>
  );
}
