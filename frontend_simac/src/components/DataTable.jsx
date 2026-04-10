import { Download, Info } from 'lucide-react';

export default function DataTable({ data = [] }) {
  return (
    <section className="bg-white rounded-xl editorial-shadow overflow-hidden border border-surface-container">
      <div className="p-6 border-b border-surface-container-low flex justify-between items-center">
        <h3 className="text-lg font-bold font-headline text-primary">
          Muestreo de Datos Recientes
        </h3>
        <button className="text-sm font-semibold text-primary-fixed-dim hover:text-primary transition-all flex items-center gap-2">
          <Download className="w-4 h-4" />
          Exportar Reporte Completo
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low">
              <th className="px-6 py-4 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest font-label">
                Timestamp
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest font-label">
                ID de Cálculo
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest font-label">
                Registros
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest font-label">
                Datos ND
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest font-label text-right">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low">
            {data.length > 0 ? (
              data.map((row, index) => (
                <tr
                  key={index}
                  className="hover:bg-surface-container-lowest transition-colors group"
                >
                  <td className="px-6 py-4 text-sm font-medium text-primary">
                    {new Date(row.processed_at).toLocaleString('es')}
                  </td>
                  <td className="px-6 py-4 text-sm text-on-surface-variant font-mono">
                    {row.calculation_id?.substring(0, 8)}...
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-secondary">
                    {row.record_count}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                        (row.nd_count / row.record_count) < 0.1
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-error-container text-error'
                      }`}
                    >
                      {row.nd_count}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-outline group-hover:text-primary transition-colors">
                      <Info className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">
                  No hay datos disponibles
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}