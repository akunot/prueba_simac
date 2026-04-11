import Layout    from './components/Layout';
import Dashboard from './components/Dashboard';

export default function App() {
  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: 'var(--fog)',
        backgroundImage:
          'radial-gradient(circle at 8% 15%,  rgba(45,106,79,0.09),  transparent 30%),' +
          'radial-gradient(circle at 92% 80%, rgba(26,54,93,0.06),   transparent 28%)',
      }}
    >
      <Layout>
        <Dashboard />
      </Layout>
    </div>
  );
}