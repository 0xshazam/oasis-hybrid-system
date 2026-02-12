import './App.css';
import { ThemeProvider } from './components/theme-provider';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <Dashboard />
    </ThemeProvider>
  );
}

export default App;
