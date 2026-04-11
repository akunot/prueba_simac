import { CloudUpload, Loader2 } from 'lucide-react';
import { useState, useCallback } from 'react';
import { homogenizeData } from '../services/api';

export default function Dropzone({ onFileUpload }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState(null);

  const processFile = async (file) => {
    setIsProcessing(true);
    setMessage(null);
    
    try {
      const text = await file.text();
      let records;
      let stationId = 'default-station';
      
      if (file.name.endsWith('.json')) {
        const data = JSON.parse(text);
        // Try different possible field names for records
        records = Array.isArray(data) ? data : data.datos || data.records || data.data || [];
        // Extract station ID if available
        if (data.estacion) {
          stationId = data.estacion;
        } else if (data.station_id) {
          stationId = data.station_id;
        }
      } else if (file.name.endsWith('.csv')) {
        // Simple CSV parser
        const lines = text.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        records = lines.slice(1).map(line => {
          const values = line.split(',');
          const record = {};
          headers.forEach((header, i) => {
            record[header] = values[i]?.trim();
          });
          return record;
        });
      } else {
        throw new Error('Formato no soportado');
      }
      
      if (records.length === 0) {
        throw new Error('No se encontraron registros en el archivo');
      }
      
      // Send to backend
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
    input.onchange = (e) => {
      const files = Array.from(e.target.files);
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
          <h3 className="text-xl font-bold font-headline text-primary mb-2">
            Carga de Datos de Estación
          </h3>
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