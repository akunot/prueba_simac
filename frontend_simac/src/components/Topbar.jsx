import { useState, useEffect } from 'react';
import { Search, Database, Bell } from 'lucide-react';
import { checkDatabaseHealth } from '../services/api';

export default function Topbar() {
  const [dbStatus, setDbStatus] = useState({ status: 'checking' });

  useEffect(() => {
    const checkDb = async () => {
      try {
        const result = await checkDatabaseHealth();
        setDbStatus(result);
      } catch (error) {
        setDbStatus({ status: 'error', database: 'disconnected' });
      }
    };
    checkDb();
    const interval = setInterval(checkDb, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex justify-between items-center px-8 h-16 ml-64 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
      {/* Left Section */}
      <div className="flex items-center gap-6">
        <h2 className="hidden md:block text-lg font-bold text-primary dark:text-white font-headline tracking-tight">
          SIMAC - Homogenización Climática
        </h2>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
          dbStatus.database === 'connected' 
            ? 'bg-secondary-container' 
            : 'bg-error-container'
        }`}>
          <span className={`w-2 h-2 rounded-full ${
            dbStatus.database === 'connected' 
              ? 'bg-secondary animate-pulse' 
              : 'bg-error'
          }`}></span>
          <span className={`text-[10px] font-bold font-label uppercase tracking-wider ${
            dbStatus.database === 'connected'
              ? 'text-on-secondary-container'
              : 'text-error'
          }`}>
            PostgreSQL: {dbStatus.database === 'connected' ? 'Conectado' : 'Desconectado'}
          </span>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative flex items-center bg-surface-container-low px-3 py-1.5 rounded-xl text-on-surface-variant">
          <Search className="w-5 h-5 mr-2" />
          <input
            className="bg-transparent border-none focus:ring-0 text-sm p-0 w-48"
            placeholder="Buscar estación..."
            type="text"
          />
        </div>

        {/* Database Button */}
        <button className="p-2 text-slate-500 hover:text-primary transition-colors">
          <Database className="w-5 h-5" />
        </button>

        {/* Notifications Button */}
        <button className="p-2 text-slate-500 hover:text-primary transition-colors">
          <Bell className="w-5 h-5" />
        </button>

        {/* Profile Avatar */}
        <div className="h-8 w-8 rounded-full bg-surface-container-highest overflow-hidden">
          <img
            alt="Researcher Profile"
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAe55oUOdCsb7f5eYv5YboWHJhOAjs4QkK9AwFttnUa3RH_hMjqyGSOipJoouQ7Qp11uEaZBaAmMIjDqUuS7dmftztPKqkfb1hGM8fqswB8Gjt9th_4sRpggmAYV9M3ag4EzZPHU5AfzgXyjKI6Y_axbVoIii-8cIR7cnxIIvmI5wb57GoLGT2NandeXwOXP5S5Dpngipx7oom9r3vgIIu4CjJkDI_J8HirUoDe9RzSAV86y26D7dRML3zJ1_nfNOiw2h8cwZ81A9U"
          />
        </div>
      </div>
    </header>
  );
}