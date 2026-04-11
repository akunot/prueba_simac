import { Download, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';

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

function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (/[\n",]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function downloadReport(data) {
  if (!data || data.length === 0) return;

  const headers = columns.map((column) => column.label);
  const rows = data.map((row) =>
    columns.map((column) => escapeCsvValue(row[column.key]))
  );

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'simac-reporte.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadPdfReport(data) {
  if (!data || data.length === 0) return;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const lineHeight = 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SIMAC — Informe de Homogenización', margin, margin + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor('#4b5563');
  doc.text(`Registros procesados: ${data.length}`, margin, margin + 30);
  doc.text(`Generado: ${new Date().toLocaleString()}`, margin, margin + 45);

  const tableTop = margin + 65;
  const columnWidths = [70, 58, 58, 62, 62, 54, 66, 58, 70, 70, 70, 74];
  const startX = margin;
  let currentY = tableTop;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor('#111827');

  let currentX = startX;
  columns.forEach((column, index) => {
    doc.text(column.label, currentX, currentY);
    currentX += columnWidths[index] || 60;
  });

  currentY += lineHeight;
  doc.setDrawColor(220);
  doc.line(startX, currentY - 12, pageWidth - margin, currentY - 12);
  doc.setFont('helvetica', 'normal');

  data.forEach((row) => {
    if (currentY > pageHeight - margin) {
      doc.addPage();
      currentY = margin + 40;
      currentX = startX;
      doc.setFont('helvetica', 'bold');
      columns.forEach((column, index) => {
        doc.text(column.label, currentX, currentY);
        currentX += columnWidths[index] || 60;
      });
      currentY += lineHeight;
      doc.setDrawColor(220);
      doc.line(startX, currentY - 12, pageWidth - margin, currentY - 12);
      doc.setFont('helvetica', 'normal');
    }

    currentX = startX;
    columns.forEach((column, index) => {
      const value = formatValue(column.key, row[column.key]);
      const text = typeof value === 'string' ? value : String(value);
      const wrapped = doc.splitTextToSize(text, columnWidths[index] - 4);
      doc.text(wrapped, currentX, currentY);
      currentX += columnWidths[index] || 60;
    });
    currentY += lineHeight;
  });

  doc.save('simac-reporte.pdf');
}

export default function DataTable({ data = [] }) {
  return (
    <section className="bg-white rounded-xl editorial-shadow overflow-hidden border border-surface-container">
      <div className="p-6 border-b border-surface-container-low flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
        <div>
          <h3 className="text-lg font-bold font-headline text-primary">Datos Procesados</h3>
          <p className="text-sm text-on-surface-variant mt-1">Resultados detallados del proceso de homogenización.</p>
          <p className="text-sm text-on-surface-variant mt-1">Registros: {data.length}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={data.length === 0}
            onClick={() => downloadReport(data)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              data.length === 0
                ? 'border-surface-container text-on-surface-variant cursor-not-allowed bg-surface'
                : 'border-surface-container text-primary-fixed-dim hover:border-secondary hover:text-primary'
            }`}
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            type="button"
            disabled={data.length === 0}
            onClick={() => downloadPdfReport(data)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              data.length === 0
                ? 'border-surface-container text-on-surface-variant cursor-not-allowed bg-surface'
                : 'border-surface-container text-secondary hover:border-secondary hover:text-secondary'
            }`}
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
        </div>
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
                <tr key={index} className="hover:bg-surface-container-low transition-colors group text-on-surface">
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
