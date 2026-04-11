import { Download, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';

/* ── Column definitions ───────────────────────────────────────── */
const columns = [
  { key: 'fecha',         label: 'Fecha',             width: 'w-[100px]' },
  { key: 'hora',          label: 'Hora',              width: 'w-[80px]',  mono: true },
  { key: 'temp',          label: 'Temp (°C)',         width: 'w-[90px]' },
  { key: 'vel_viento',    label: 'Vel. Viento',       width: 'w-[100px]' },
  { key: 'dir_viento',    label: 'Dir. Viento',       width: 'w-[100px]', hidden: 'hidden xl:table-cell' },
  { key: 'dir_viento_rosa', label: 'Dir. Rosa',       width: 'w-[88px]' },
  { key: 'presion',       label: 'Presión (hPa)',     width: 'w-[110px]', hidden: 'hidden lg:table-cell' },
  { key: 'humedad',       label: 'Humedad (%)',       width: 'w-[104px]', hidden: 'hidden lg:table-cell' },
  { key: 'ppt_cincom',    label: 'Precip. (mm)',      width: 'w-[106px]', hidden: 'hidden xl:table-cell' },
  { key: 'rad_solar',     label: 'Rad. Solar (W/m²)', width: 'w-[130px]', hidden: 'hidden xl:table-cell' },
  { key: 'evt_cincom',    label: 'Evapotrans. (mm)',  width: 'w-[130px]', hidden: 'hidden xl:table-cell' },
  { key: 'method',        label: 'Método',            width: 'w-[140px]' },
];

/* ── Helpers ──────────────────────────────────────────────────── */
function formatValue(key, value) {
  if (typeof value === 'number') return value.toFixed(2);
  return value ?? '—';
}

function methodBadgeClass(method) {
  if (method === 'linear_interpolation') return 'badge-li';
  if (method === 'direct_previous' || method === 'direct_next') return 'badge-dp';
  return 'badge-nd';
}

function escapeCsv(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[[\n",]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/* ── CSV download ─────────────────────────────────────────────── */
function downloadCsv(data) {
  if (!data?.length) return;
  const headers = columns.map((c) => c.label);
  const rows    = data.map((row) => columns.map((c) => escapeCsv(row[c.key])));
  const csv     = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob    = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url     = URL.createObjectURL(blob);
  const a       = Object.assign(document.createElement('a'), { href: url, download: 'simac-reporte.csv' });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ── PDF download ─────────────────────────────────────────────── */
function downloadPdf(data) {
  if (!data?.length) return;
  const doc       = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const margin    = 36;
  const pageW     = doc.internal.pageSize.getWidth();
  const pageH     = doc.internal.pageSize.getHeight();
  const lineH     = 18;
  const colWidths = [70, 56, 56, 60, 60, 52, 66, 56, 68, 70, 70, 72];

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor('#1a365d');
  doc.text('SIMAC — Informe de Homogenización', margin, margin + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor('#475569');
  doc.text(`Registros procesados: ${data.length}`, margin, margin + 28);
  doc.text(`Generado: ${new Date().toLocaleString('es-CO')}`, margin, margin + 42);

  let y = margin + 62;

  const drawHeaderRow = () => {
    let x = margin;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor('#111827');
    columns.forEach((c, i) => { doc.text(c.label, x, y); x += colWidths[i] || 60; });
    y += lineH;
    doc.setDrawColor(200);
    doc.line(margin, y - 12, pageW - margin, y - 12);
    doc.setFont('helvetica', 'normal');
  };

  drawHeaderRow();

  data.forEach((row) => {
    if (y > pageH - margin) {
      doc.addPage();
      y = margin + 40;
      drawHeaderRow();
    }
    let x = margin;
    columns.forEach((c, i) => {
      const val  = formatValue(c.key, row[c.key]);
      const text = String(val);
      doc.text(doc.splitTextToSize(text, colWidths[i] - 4), x, y);
      x += colWidths[i] || 60;
    });
    y += lineH;
  });

  doc.save('simac-reporte.pdf');
}

/* ── Component ────────────────────────────────────────────────── */
export default function DataTable({ data = [] }) {
  return (
    <section className="simac-card simac-card-accent p-6">
      <div className="relative z-10">

        {/* Header row */}
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#1a365d]">Datos Procesados</h3>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Registros homogeneizados — descarga en PDF o CSV
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={data.length === 0}
              onClick={() => downloadCsv(data)}
              className={[
                'inline-flex items-center gap-2 rounded-full border border-[#cbd5e1]',
                'bg-[#eef4fb] px-4 py-2 text-sm font-semibold text-[#1a365d] transition',
                data.length === 0 ? 'cursor-not-allowed opacity-50' : 'hover:bg-[#dbe7f5]',
              ].join(' ')}
            >
              <Download className="h-4 w-4" />
              CSV
            </button>

            <button
              type="button"
              disabled={data.length === 0}
              onClick={() => downloadPdf(data)}
              className={[
                'inline-flex items-center gap-2 rounded-full border-0',
                'bg-[#2d6a4f] px-4 py-2 text-sm font-semibold text-white',
                'shadow-[0_4px_14px_rgba(45,106,79,0.32)] transition',
                data.length === 0 ? 'cursor-not-allowed opacity-50' : 'hover:bg-[#235741]',
              ].join(' ')}
            >
              <FileText className="h-4 w-4" />
              PDF
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-[22px] border border-[#eef1f6] bg-white shadow-sm">
          <table className="min-w-[1100px] w-full border-collapse text-left text-sm">
            <thead className="bg-[#f5f8fb] text-[11px] uppercase tracking-[0.16em] text-[#64748b]">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 font-semibold ${col.width} ${col.hidden ?? ''}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {data.length > 0 ? (
                data.map((row, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 0 ? 'bg-[#f7f9fb]' : 'bg-white'}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={[
                          'px-4 py-3 align-top',
                          col.width,
                          col.hidden ?? '',
                          col.mono ? 'font-mono-data text-[#1e293b]' : 'text-[#334155]',
                          col.key === 'temp' && row[col.key] === 'ND' ? 'font-semibold text-[#9d2235]' : '',
                        ].join(' ')}
                      >
                        {col.key === 'method' ? (
                          <span className={methodBadgeClass(row[col.key])}>
                            {row[col.key]}
                          </span>
                        ) : (
                          formatValue(col.key, row[col.key])
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-[#64748b]">
                    No hay datos disponibles. Carga un archivo para ver los resultados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  );
}