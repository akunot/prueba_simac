import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function Chart({ data = [] }) {
  // Transform processed data to chart format using fecha and hora fields
  const chartData = data.map((item) => {
    // Format time label from hora field
    const timeLabel = item.hora ? item.hora.substring(0, 5) : ''; // HH:MM
    return {
      time: timeLabel,
      temp: typeof item.temp === 'number' ? item.temp : null,
      isND: item.temp === 'ND' || item.method === 'nd',
      method: item.method,
    };
  });

  // Calculate temperature range
  const validTemps = data.filter(d => typeof d.temp === 'number').map(d => d.temp);
  const minTemp = validTemps.length > 0 ? Math.floor(Math.min(...validTemps)) : 0;
  const maxTemp = validTemps.length > 0 ? Math.ceil(Math.max(...validTemps)) : 30;

  // Get first and last time for range
  const firstTime = chartData[0]?.time || '';
  const lastTime = chartData[chartData.length - 1]?.time || '';

  return (
    <section className="bg-white rounded-xl p-8 editorial-shadow overflow-hidden">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h3 className="text-xl font-bold font-headline text-primary mb-1">
            Visualización de Homogenización
          </h3>
          <p className="text-sm text-on-surface-variant font-body">
            Datos homogenizados cada 5 minutos - Rango: {firstTime} a {lastTime}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span className="text-xs font-medium text-primary">Temperatura</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-error"></div>
            <span className="text-xs font-medium text-error">Sin datos (ND)</span>
          </div>
        </div>
      </div>
      
      <div className="h-80 w-full mb-4">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c4c6cf" opacity={0.3} />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 11, fill: '#43474e' }} 
                tickLine={true}
                axisLine={{ stroke: '#c4c6cf' }}
                interval="preserveStartEnd"
              />
              <YAxis 
                domain={[minTemp - 2, maxTemp + 2]}
                tick={{ fontSize: 11, fill: '#43474e' }} 
                tickLine={true}
                axisLine={{ stroke: '#c4c6cf' }}
                tickFormatter={(value) => `${value}°C`}
                label={{ value: 'Temperatura (°C)', angle: -90, position: 'insideLeft', fill: '#43474e' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a365d', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#ffffff'
                }}
                labelStyle={{ color: '#ffffff', fontSize: 12, fontWeight: 600 }}
                itemStyle={{ color: '#ffffff', fontSize: 12 }}
                formatter={(value, name, props) => {
                  if (props.payload.isND) return ['Sin datos', 'ND'];
                  return [`${value}°C`, 'Temperatura'];
                }}
                labelFormatter={(label) => `Hora: ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="temp"
                stroke="#002045"
                strokeWidth={2}
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (payload.isND) {
                    return <circle key={`dot-${cx}`} cx={cx} cy={cy} r={4} fill="#dc2626" strokeWidth={0} />;
                  }
                  return <circle key={`dot-${cx}`} cx={cx} cy={cy} r={3} fill="#002045" strokeWidth={0} />;
                }}
                connectNulls={false}
                name="Temperatura"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-on-surface-variant">
            <p className="text-sm">No hay datos disponibles. Carga archivos para procesar.</p>
          </div>
        )}
      </div>
      
      <div className="text-center text-xs text-on-surface-variant">
        <span>Rango de horas procesadas: {firstTime} - {lastTime} | {chartData.filter(d => !d.isND).length} datos válidos, {chartData.filter(d => d.isND).length} ND</span>
      </div>
    </section>
  );
}
