import { CloudUpload, Loader2 } from 'lucide-react';
import { useState, useCallback } from 'react';
import { homogenizeData } from '../services/api';

/* ── CSV helpers ──────────────────────────────────────────────── */
const normalizeHeader = (h) =>
  h.replace(/^\uFEFF/, '').trim().toLowerCase()
    .replace(/\r|\n/g, '').replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

const parseCsvLine = (line) => {
  const values = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
      continue;
    }
    if (char === ',' && !inQuotes) { values.push(current); current = ''; continue; }
    current += char;
  }
  values.push(current);
  return values.map((v) => v.trim());
};

const REQUIRED_CSV_FIELDS = [
  'fecha', 'hora', 'temp', 'vel_viento', 'presion', 'humedad', 'ppt_cincom', 'rad_solar', 'evt_cincom',
];

const parseCsvRecords = (text) => {
  const cleaned = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/^\uFEFF/, '');
  const lines = cleaned.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map(normalizeHeader);
  const missing = REQUIRED_CSV_FIELDS.filter((f) => !new Set(headers).has(f));
  if (missing.length > 0) throw new Error(`CSV inválido: faltan encabezados (${missing.join(', ')})`);
  return lines.slice(1)
    .map((line) => {
      const values = parseCsvLine(line);
      const record = {};
      headers.forEach((h, i) => { record[h] = values[i] ?? ''; });
      return record;
    })
    .filter((r) => Object.values(r).some((v) => String(v).trim().length > 0));
};

/* ── Component ────────────────────────────────────────────────── */
export default function Dropzone({ onFileUpload }) {
  const [isDragging, setIsDragging]     = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage]           = useState(null);

  const processFile = async (file) => {
    setIsProcessing(true);
    setMessage(null);
    try {
      const text = await file.text();
      let records  = [];
      let stationId = 'default-station';

      if (/\.json$/i.test(file.name)) {
        const data = JSON.parse(text);
        records   = Array.isArray(data) ? data : data.datos || data.records || data.data || [];
        stationId = data.estacion || data.station_id || data.stationId || stationId;
      } else if (/\.csv$/i.test(file.name)) {
        records = parseCsvRecords(text);
      } else {
        throw new Error('Formato no soportado. Usa .json o .csv');
      }

      if (!records || records.length === 0)
        throw new Error('No se encontraron registros en el archivo');

      const result = await homogenizeData(stationId, records);
      setMessage({ type: 'success', text: `Procesado: ${result.results?.length || 0} registros homogeneizados` });
      if (onFileUpload) onFileUpload(result);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Error al procesar archivo' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver  = useCallback((e) => { e.preventDefault(); setIsDragging(true);  }, []);
  const handleDragLeave = useCallback((e) => { e.preventDefault(); setIsDragging(false); }, []);
  const handleDrop      = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) processFile(files[0]);
  }, []);
  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.csv';
    input.multiple = false;
    input.onchange = (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) processFile(files[0]);
    };
    input.click();
  }, []);

  return (
    /* ── Outer card ─────────────────────────────── */
    <div className="simac-card simac-card-accent p-6 lg:p-8">
      <div className="relative z-10 flex flex-col gap-5">

        {/* Header */}
        <div>
          <p className="simac-label mb-1">Carga de datos</p>
          <h2 className="font-display text-2xl font-bold text-[#1a365d]">Datos de estación</h2>
          <p className="mt-2 text-sm leading-7 text-[#475569]">
            Arrastra un archivo JSON o CSV para iniciar el proceso de homogenización
            y obtener resultados con calidad técnica.
          </p>
        </div>

        {/* Status badge */}
        {message && (
          <div
            className={`inline-flex items-center gap-3 self-start rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition-all ${
              message.type === 'success'
                ? 'bg-[#d8f3dc] text-[#2d6a4f]'
                : 'bg-[#fee2e2] text-[#9d2235]'
            }`}
          >
            <span>{message.text}</span>
            {message.type === 'success' && (
              <span className="pulse-dot h-2 w-2 rounded-full bg-[#2d6a4f]" />
            )}
          </div>
        )}

        {/* Drop area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          className={[
            'relative cursor-pointer rounded-[22px] border-2 border-dashed px-8 py-14 text-center transition-all duration-200',
            'bg-[image:repeating-linear-gradient(180deg,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.55)_2%,transparent_2%,transparent_4%)]',
            isProcessing ? 'pointer-events-none opacity-60' : '',
            isDragging
              ? 'border-[#2d6a4f] bg-[#eef7f3]'
              : 'border-[#b0c4d8] bg-gradient-to-br from-[#fdfbf7] to-[#eef4fb] hover:border-[#2d6a4f] hover:bg-[#eef7f3]',
          ].join(' ')}
          style={{
            backgroundImage: isDragging
              ? undefined
              : 'radial-gradient(circle at top left, rgba(45,106,79,0.07), transparent 30%), repeating-linear-gradient(180deg,rgba(255,255,255,0.55) 0%,rgba(255,255,255,0.55) 2%,transparent 2%,transparent 4%)',
          }}
        >
          {/* Cloud icon */}
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#eef7f3] shadow-[0_8px_24px_rgba(45,106,79,0.15)]">
            {isProcessing
              ? <Loader2 className="h-8 w-8 animate-spin text-[#2d6a4f]" />
              : <CloudUpload className="h-8 w-8 text-[#2d6a4f]" />
            }
          </div>

          <p className="text-base font-semibold text-[#1a365d]">
            {isProcessing
              ? 'Procesando archivo…'
              : 'Arrastra aquí tu archivo o haz clic para seleccionar'}
          </p>
          <p className="mt-2 text-sm text-[#64748b]">
            JSON · CSV · hasta 50 MB · fecha / hora y mediciones ambientales
          </p>

          {/* Format pills */}
          <div className="mt-4 flex justify-center gap-2">
            <span className="rounded-full bg-[rgba(45,106,79,0.1)] px-3 py-1 text-xs font-semibold text-[#2d6a4f]">.json</span>
            <span className="rounded-full bg-[rgba(26,54,93,0.08)] px-3 py-1 text-xs font-semibold text-[#1a365d]">.csv</span>
          </div>
        </div>

      </div>
    </div>
  );
}