import { CloudUpload, Loader2 } from 'lucide-react';
import { useState, useCallback } from 'react';
import { homogenizeData } from '../services/api';

const normalizeHeader = (header) =>
  header
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/\r|\n/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');

const parseCsvLine = (line) => {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  values.push(current);
  return values.map((value) => value.trim());
};

const EXPECTED_CSV_FIELDS = [
  'fecha',
  'hora',
  'temp',
  'vel_viento',
  'dir_viento',
  'dir_viento_rosa',
  'presion',
  'humedad',
  'ppt_cincom',
  'rad_solar',
  'evt_cincom',
];

const REQUIRED_CSV_FIELDS = ['fecha', 'hora', 'temp', 'vel_viento', 'presion', 'humedad', 'ppt_cincom', 'rad_solar', 'evt_cincom'];

const parseCsvRecords = (text) => {
  const cleaned = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/^\uFEFF/, '');
  const lines = cleaned.split('\n').filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return [];
  }

  const headers = parseCsvLine(lines[0]).map(normalizeHeader);
  const headerSet = new Set(headers);
  const missingHeaders = REQUIRED_CSV_FIELDS.filter((field) => !headerSet.has(field));

  if (missingHeaders.length > 0) {
    throw new Error(
      `CSV inválido: faltan encabezados esperados (${missingHeaders.join(', ')})`
    );
  }

  const records = lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const record = {};
    headers.forEach((header, index) => {
      record[header] = values[index] ?? '';
    });
    return record;
  }).filter((record) =>
    Object.values(record).some((value) => String(value).trim().length > 0)
  );

  return records;
};

export default function Dropzone({ onFileUpload }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState(null);

  const processFile = async (file) => {
    setIsProcessing(true);
    setMessage(null);

    try {
      const text = await file.text();
      let records = [];
      let stationId = 'default-station';

      if (/\.json$/i.test(file.name)) {
        const data = JSON.parse(text);
        records = Array.isArray(data) ? data : data.datos || data.records || data.data || [];
        if (data.estacion) {
          stationId = data.estacion;
        } else if (data.station_id) {
          stationId = data.station_id;
        } else if (data.stationId) {
          stationId = data.stationId;
        }
      } else if (/\.csv$/i.test(file.name)) {
        records = parseCsvRecords(text);
      } else {
        throw new Error('Formato no soportado');
      }

      if (!records || records.length === 0) {
        throw new Error('No se encontraron registros en el archivo');
      }

      const result = await homogenizeData(stationId, records);
      setMessage({ type: 'success', text: `Procesado: ${result.results?.length || 0} registros` });
      if (onFileUpload) {
        onFileUpload(result);
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Error al procesar archivo' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.csv';
    input.multiple = false;
    input.onchange = (event) => {
      const files = Array.from(event.target.files || []);
      if (files.length > 0) {
        processFile(files[0]);
      }
    };
    input.click();
  }, []);

  return (
    <div className="col-span-12 lg:col-span-7 bg-white rounded-xl p-8 editorial-shadow border border-white">
      <div className="flex flex-col h-full justify-between">
        <div>
          <h3 className="text-xl font-bold font-headline text-primary mb-2">Carga de Datos de Estación</h3>
          <p className="text-sm text-on-surface-variant mb-6 font-body">
            Arrastre archivos JSON o CSV para iniciar el proceso de homogenización climática de alta precisión.
          </p>
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-secondary-container text-on-secondary-container'
              : 'bg-error-container text-error'
          }`}>
            {message.text}
          </div>
        )}

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          className={`relative group cursor-pointer border-2 border-dashed border-outline-variant bg-surface-container-low rounded-xl p-10 flex flex-col items-center justify-center transition-all ${
            isDragging
              ? 'bg-surface-container-high border-secondary'
              : 'hover:bg-surface-container-high hover:border-secondary'
          } ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
        >
          {isProcessing ? (
            <Loader2 className="w-10 h-10 text-secondary mb-4 animate-spin" />
          ) : (
            <CloudUpload className="w-10 h-10 text-secondary mb-4" />
          )}
          <p className="text-sm font-semibold text-primary">
            {isProcessing ? 'Procesando...' : 'Suelte los archivos aquí para procesar'}
          </p>
          <p className="text-[10px] text-on-surface-variant mt-1 uppercase tracking-widest font-label">
            Formato admitido: JSON, CSV (Max 50MB)
          </p>
        </div>
      </div>
    </div>
  );
}
