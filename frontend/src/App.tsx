import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Dashboard } from './pages/Dashboard'
import { Employees } from './pages/Employees'
import { Cards } from './pages/Cards'
import { Audit } from './pages/Audit'
import { Settings } from './pages/Settings'
import { Onboarding } from './pages/Onboarding'

// Wrapper pour afficher Navbar conditionnellement
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const hideNavbar = location.pathname === '/onboarding';
  
  return (
    <>
      {!hideNavbar && <Navbar />}
      {children}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/" element={<Navigate to="/onboarding" />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}

export default App
