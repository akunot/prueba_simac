import { useState, useEffect } from 'react';
import Dropzone from './Dropzone';
import StatsCard from './StatsCard';
import Chart from './Chart';
import DataTable from './DataTable';
import { getHistory } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalRecords: 0,
    totalIntervals: 0,
    ndPercentage: 0,
  });
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getHistory(10, 0);
        setHistoryData(result.items || []);
        
        // Calculate stats from history
        const totalRecords = result.items?.reduce((acc, item) => acc + item.record_count, 0) || 0;
        const totalNd = result.items?.reduce((acc, item) => acc + item.nd_count, 0) || 0;
        const ndPercentage = totalRecords > 0 ? ((totalNd / totalRecords) * 100).toFixed(1) : 0;
        
        setStats({
          totalRecords,
          totalIntervals: result.total || 0,
          ndPercentage,
        });
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <>
      {/* Asymmetric Bento Header */}
      <section className="grid grid-cols-12 gap-6">
        {/* Dropzone: The Input Core */}
        <Dropzone />
        
        {/* KPI Cluster: The Narrative */}
        <div className="col-span-12 lg:col-span-5 grid grid-cols-1 gap-4">
          <StatsCard
            title="Registros Procesados"
            value={stats.totalRecords.toLocaleString() || '0'}
            change="+12.3%"
            changeType="positive"
            subtitle="vs. periodo anterior"
            variant="primary"
          />
          <StatsCard
            title="Registros en Historial"
            value={stats.totalIntervals.toLocaleString() || '0'}
            subtitle="total de homogenizaciones"
            variant="secondary"
          />
          <StatsCard
            title="% de Datos ND"
            value={`${stats.ndPercentage}%`}
            change={parseFloat(stats.ndPercentage) < 5 ? 'Estable' : 'Alto'}
            changeType="neutral"
            subtitle={parseFloat(stats.ndPercentage) < 5 ? 'dentro del margen' : 'revisar'}
            variant="error"
          />
        </div>
      </section>

      {/* Interactive Visualization Section */}
      <Chart data={historyData} />

      {/* Modern Data Table */}
      <DataTable data={historyData} />
    </>
  );
}