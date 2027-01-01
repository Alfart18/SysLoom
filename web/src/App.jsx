import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import HardwareDetail from './pages/HardwareDetail';
import LiveMonitor from './pages/LiveMonitor';
import ProgramsManager from './pages/ProgramsManager';
import StartupManager from './pages/StartupManager';
import StorageCleaner from './pages/StorageCleaner';
import DriversManager from './pages/DriversManager';
import HealthSnapshots from './pages/HealthSnapshots';
import PcDoctor from './pages/PcDoctor';
import SecurityCenter from './pages/SecurityCenter';
import MiniHud from './pages/MiniHud';
import { useLiveMetrics } from './hooks/useLiveMetrics';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('sysloom-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export default function App() {
  const live = useLiveMetrics();
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sysloom-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <Routes>
      <Route
        path="/hud"
        element={<MiniHud live={live} theme={theme} onToggleTheme={toggleTheme} />}
      />
      <Route
        path="/*"
        element={
          <Layout
            liveConnected={live.connected}
            liveLatest={live.latest}
            theme={theme}
            onToggleTheme={toggleTheme}
          >
            <Routes>
              <Route path="/" element={<Dashboard live={live} />} />
              <Route path="/procesos" element={<LiveMonitor live={live} />} />
              <Route path="/salud" element={<HealthSnapshots />} />
              <Route path="/doctor" element={<PcDoctor />} />
              <Route path="/seguridad" element={<SecurityCenter />} />
              <Route path="/programas" element={<ProgramsManager />} />
              <Route path="/controladores" element={<DriversManager />} />
              <Route path="/inicio" element={<StartupManager />} />
              <Route path="/limpiador" element={<StorageCleaner />} />
              <Route path="/placa" element={<HardwareDetail moduleKey="placa" />} />
              <Route path="/cpu" element={<HardwareDetail moduleKey="cpu" />} />
              <Route path="/ram" element={<HardwareDetail moduleKey="ram" />} />
              <Route path="/graficos" element={<HardwareDetail moduleKey="graficos" />} />
              <Route path="/sistema" element={<HardwareDetail moduleKey="sistema" />} />
              <Route path="/disco" element={<HardwareDetail moduleKey="disco" />} />
              <Route path="/usb" element={<HardwareDetail moduleKey="usb" />} />
              <Route path="/bios" element={<HardwareDetail moduleKey="bios" />} />
              <Route path="/red" element={<HardwareDetail moduleKey="red" />} />
              <Route path="/wifi" element={<HardwareDetail moduleKey="wifi" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        }
      />
    </Routes>
  );
}
