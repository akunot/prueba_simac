import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

/* ── Custom ND dot ─────────────────────────────────────────────── */
function NdDot({ cx, cy }) {
  return (
    <g>
      {/* outer halo */}
      <circle cx={cx} cy={cy} r={11} fill="#fee2e2" opacity={0.6} />
      {/* inner ring */}
      <circle cx={cx} cy={cy} r={6}  fill="#fecaca" />
      {/* center */}
      <circle cx={cx} cy={cy} r={3}  fill="#dc2626" />
    </g>
  );
}

/* ── Custom regular dot ────────────────────────────────────────── */
function ValidDot({ cx, cy }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={5} fill="#1a365d" stroke="white" strokeWidth={2} />
    </g>
  );
}

export default function Chart({ data = [] }) {
  /* Prepare series */
  const chartData = data.map((item) => ({
    time:   item.hora ? item.hora.substring(0, 5) : '',
    temp:   typeof item.temp === 'number' ? item.temp : null,
    isND:   item.temp === 'ND' || item.method === 'nd',
    method: item.method,
  }));

  const validTemps = data.filter((d) => typeof d.temp === 'number').map((d) => d.temp);
  const minTemp    = validTemps.length > 0 ? Math.floor(Math.min(...validTemps)) : 0;
  const maxTemp    = validTemps.length > 0 ? Math.ceil(Math.max(...validTemps))  : 30;
  const firstTime  = chartData[0]?.time ?? '';
  const lastTime   = chartData[chartData.length - 1]?.time ?? '';

  return (
    /* ── Chart card ──────────────────────────────────────────── */
    <section
      className="relative overflow-hidden rounded-[32px] border border-[#e4ebf4] p-6 shadow-[0_24px_60px_rgba(26,54,93,0.09)]"
      style={{
        background: 'linear-gradient(160deg, #eef4fb 0%, #f0f4f8 100%)',
      }}
    >
      {/* top accent stripe */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-[#2d6a4f] via-transparent to-[#1a365d] opacity-80" />

      {/* ── Header row ──────────────────────────────────────── */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="simac-label">Visualización de Homogenización</p>
          <h3 className="font-display mt-2 text-2xl font-bold text-[#1a365d]">
            Tendencia de temperatura
          </h3>
          <p className="mt-1.5 text-sm text-[#475569]">
            Datos homogeneizados cada 5 min — rango {firstTime} a {lastTime}
          </p>
        </div>

        {/* KPI pills */}
        <div className="rounded-[20px] border border-[#d9e2ef] bg-white/90 px-5 py-4 shadow-[0_12px_28px_rgba(26,54,93,0.07)]">
          <p className="mb-2.5 text-[10px] uppercase tracking-[0.3em] text-[#64748b]">Indicadores</p>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-[#d8f3dc] px-4 py-1.5 text-sm font-semibold text-[#2d6a4f]">
              Registros Totales: {data.length}
            </span>
            <span className="rounded-full bg-[#eef4fb] px-4 py-1.5 text-sm font-semibold text-[#1a365d]">
              Datos Válidos: {validTemps.length}
            </span>
          </div>
        </div>
      </div>

      {/* ── Recharts area ────────────────────────────────────── */}
      <div className="mt-8 h-96 w-full">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
              <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%"   stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#1a365d" />
                </linearGradient>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#2563eb" stopOpacity={0.08} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0.01} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#c4c6cf" opacity={0.22} />

              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: '#475569', fontFamily: 'DM Mono' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[minTemp - 2, maxTemp + 2]}
                tick={{ fontSize: 11, fill: '#475569' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
                tickFormatter={(v) => `${v}°C`}
                label={{
                  value: 'Temperatura (°C)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#475569',
                  fontSize: 11,
                  offset: 0,
                }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a365d',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '14px',
                  color: '#ffffff',
                  fontFamily: 'DM Sans',
                }}
                labelStyle={{ color: '#ffffff', fontSize: 12, fontWeight: 600 }}
                itemStyle={{ color: '#ffffff', fontSize: 12 }}
                formatter={(value, _name, props) => {
                  if (props.payload?.isND) return ['Sin datos', 'ND'];
                  return [`${value}°C`, 'Temperatura'];
                }}
                labelFormatter={(label) => `Hora: ${label}`}
              />
              <Legend
                wrapperStyle={{ color: '#475569', fontSize: 12, fontFamily: 'DM Sans' }}
              />

              <Line
                type="monotone"
                dataKey="temp"
                stroke="url(#lineGradient)"
                strokeWidth={2.8}
                fill="url(#areaGradient)"
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (payload.isND) return <NdDot   key={`nd-${cx}`}    cx={cx} cy={cy} />;
                  return              <ValidDot key={`valid-${cx}`} cx={cx} cy={cy} />;
                }}
                connectNulls={false}
                name="Temperatura"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-[#64748b]">
              No hay datos disponibles. Carga un archivo para generar la gráfica.
            </p>
          </div>
        )}
      </div>

      {data.length > 0 && (
        <p className="mt-5 text-center text-xs text-[#64748b]">
          Los puntos en rojo indican registros sin datos (ND). La línea conecta únicamente valores válidos.
        </p>
      )}
    </section>
  );
}