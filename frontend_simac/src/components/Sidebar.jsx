import { 
  LayoutDashboard, 
  BarChart3, 
  Activity, 
  Sparkles, 
  Settings, 
  HelpCircle, 
  UserCircle,
  Leaf
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', active: true },
  { icon: BarChart3, label: 'Analytics', active: false },
  { icon: Activity, label: 'Stations', active: false },
  { icon: Sparkles, label: 'Data Processing', active: false },
  { icon: Settings, label: 'Settings', active: false },
];

const bottomItems = [
  { icon: HelpCircle, label: 'Support' },
  { icon: UserCircle, label: 'Account' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-50 dark:bg-slate-950 flex flex-col z-50">
      {/* Logo Section */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <Leaf className="text-white text-lg" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-primary dark:text-white font-headline">
            SIMAC
          </h1>
          <p className="text-[10px] uppercase tracking-[0.05em] text-on-surface-variant font-label font-bold">
            Precision Naturalist
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item, index) => (
          <div
            key={index}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer rounded-lg mx-2 transition-all duration-150 ${
              item.active
                ? 'bg-primary-container text-white scale-95'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-sm font-medium font-label">{item.label}</span>
          </div>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-1">
        {bottomItems.map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <item.icon className="w-5 h-5" />
            <span className="text-sm font-label uppercase tracking-[0.05em]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </aside>
  );
}