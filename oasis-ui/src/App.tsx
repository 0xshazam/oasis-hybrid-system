import './App.css';
import { ThemeProvider } from './components/theme-provider';
import Dashboard from './pages/Dashboard';
import SimulationPage from './pages/SimulationPage';

// Simple path-based routing — no external router dependency needed
function Router() {
  const path = window.location.pathname;
  if (path === '/simulation') return <SimulationPage />;
  return <Dashboard />;
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <Router />
    </ThemeProvider>
  );
}

export default App;
