import { Download } from 'lucide-react';

const columns = [
  { key: 'fecha', label: 'Fecha', width: 'w-[98px]' },
  { key: 'hora', label: 'Hora', width: 'w-[90px]' },
  { key: 'temp', label: 'Temp (°C)', width: 'w-[90px]' },
  { key: 'vel_viento', label: 'Vel. Viento', width: 'w-[110px]' },
  { key: 'dir_viento', label: 'Dir. Viento', width: 'w-[110px]', hidden: 'hidden xl:table-cell' },
  { key: 'dir_viento_rosa', label: 'Dir. Rosa', width: 'w-[94px]' },
  { key: 'presion', label: 'Presión (hPa)', width: 'w-[110px]', hidden: 'hidden lg:table-cell' },
  { key: 'humedad', label: 'Humedad (%)', width: 'w-[104px]', hidden: 'hidden lg:table-cell' },
  { key: 'ppt_cincom', label: 'Precip. (mm)', width: 'w-[110px]', hidden: 'hidden xl:table-cell' },
  { key: 'rad_solar', label: 'Rad. Solar (W/m²)', width: 'w-[130px]', hidden: 'hidden xl:table-cell' },
  { key: 'evt_cincom', label: 'Evapotrans. (mm)', width: 'w-[130px]', hidden: 'hidden xl:table-cell' },
  { key: 'method', label: 'Método', width: 'w-[110px]' },
];

function formatValue(key, value) {
  if (typeof value === 'number') {
    return value.toFixed(2);
  }
  return value ?? '-';
}

export default function DataTable({ data = [] }) {
  return (
    <section className="bg-white rounded-xl editorial-shadow overflow-hidden border border-surface-container">
      <div className="p-6 border-b border-surface-container-low flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
        <div>
          <h3 className="text-lg font-bold font-headline text-primary">Datos Procesados</h3>
          <p className="text-sm text-on-surface-variant mt-1">Resultados detallados del proceso de homogenización.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-full border border-surface-container px-4 py-2 text-sm font-semibold text-primary-fixed-dim transition hover:border-secondary hover:text-primary">
          <Download className="w-4 h-4" />
          Exportar reporte
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[1100px] w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low text-[11px] uppercase tracking-[0.14em] text-on-surface-variant">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-4 py-3 ${column.width} ${column.hidden || ''} font-semibold font-label text-left`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-low text-sm text-on-surface-variant">
            {data.length > 0 ? (
              data.map((row, index) => (
                <tr key={index} className="hover:bg-surface-container-lowest transition-colors group">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 py-3 ${column.width} ${column.hidden || ''} ${column.key === 'method' ? 'font-semibold text-primary' : ''} ${column.key === 'hora' ? 'font-mono' : ''}`}
                    >
                      {formatValue(column.key, row[column.key])}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-on-surface-variant">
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
