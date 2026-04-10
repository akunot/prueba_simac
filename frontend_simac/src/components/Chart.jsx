import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Chart({ data = [] }) {
  // Transform history data to chart format
  const chartData = data.map((item, index) => ({
    time: new Date(item.processed_at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }),
    original: item.record_count,
    homogenized: item.record_count - item.nd_count,
  })).reverse();

  return (
    <section className="bg-white rounded-xl p-8 editorial-shadow overflow-hidden">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h3 className="text-xl font-bold font-headline text-primary mb-1">
            Visualización de Homogenización
          </h3>
          <p className="text-sm text-on-surface-variant font-body">
            Comparativa en tiempo real de la serie original y el resultado procesado.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-primary"></div>
            <span className="text-xs font-medium text-primary">Serie Original</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-secondary"></div>
            <span className="text-xs font-medium text-secondary">Serie Homogenizada</span>
          </div>
        </div>
      </div>
      
      <div className="h-64 w-full mb-4">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c4c6cf" opacity={0.3} />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10, fill: '#43474e' }} 
                tickLine={false}
                axisLine={{ stroke: '#c4c6cf' }}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#43474e' }} 
                tickLine={false}
                axisLine={{ stroke: '#c4c6cf' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a365d', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#ffffff'
                }}
              />
              <Line
                type="monotone"
                dataKey="original"
                stroke="#002045"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                name="Serie Original"
              />
              <Line
                type="monotone"
                dataKey="homogenized"
                stroke="#2c694e"
                strokeWidth={3}
                dot={false}
                name="Serie Homogenizada"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-on-surface-variant">
            <p className="text-sm">No hay datos disponibles. Carga archivos para procesar.</p>
          </div>
        )}
      </div>
      
      <div className="flex justify-between px-2">
        <span className="text-[10px] text-on-surface-variant font-label uppercase">00:00</span>
        <span className="text-[10px] text-on-surface-variant font-label uppercase">06:00</span>
        <span className="text-[10px] text-on-surface-variant font-label uppercase font-bold text-primary">12:00</span>
        <span className="text-[10px] text-on-surface-variant font-label uppercase">18:00</span>
        <span className="text-[10px] text-on-surface-variant font-label uppercase">23:55</span>
      </div>
    </section>
  );
}