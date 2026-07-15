import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import Navbar from './components/landing/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Leaderboard from './pages/Leaderboard';
import Rewards from './pages/Rewards';
import TrustLookup from './pages/TrustLookup';
import Garage from './pages/Garage';
import CustomerPortal from './pages/CustomerPortal';
import { Toaster } from './components/ui/toaster';
import ProtectedRoute from './components/ProtectedRoute';

function MainApp() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState('landing');

  // Handle Hash Routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setCurrentView(hash);
      } else {
        setCurrentView('landing');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // run on load

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (view) => {
    window.location.hash = view;
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <Landing onNavigate={handleNavigate} />;
      case 'login':
        return <Login onNavigate={handleNavigate} />;
      case 'register':
        return <Register onNavigate={handleNavigate} />;
      case 'forgot-password':
        return <ForgotPassword onNavigate={handleNavigate} />;
      case 'reset-password':
        return <ResetPassword onNavigate={handleNavigate} />;
      case 'trust-lookup':
        return <TrustLookup onNavigate={handleNavigate} />;
      case 'garage':
        return <Garage onNavigate={handleNavigate} />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'rewards':
        return (
          <ProtectedRoute allowedRoles={['employee']}>
            <div className="pt-24 max-w-7xl mx-auto px-6 pb-12">
              <Rewards />
            </div>
          </ProtectedRoute>
        );
      case 'dashboard':
        return (
          <ProtectedRoute allowedRoles={['employee']}>
            <Dashboard onNavigate={handleNavigate} />
          </ProtectedRoute>
        );
      case 'branch-dashboard':
        return (
          <ProtectedRoute allowedRoles={['branch']}>
            <Dashboard onNavigate={handleNavigate} />
          </ProtectedRoute>
        );
      case 'customer-portal':
        return <CustomerPortal onNavigate={handleNavigate} />;
      default:
        return <Landing onNavigate={handleNavigate} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const isAuthPage = ['login', 'register', 'forgot-password', 'reset-password'].includes(currentView);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {!isAuthPage && <Navbar onNavigate={handleNavigate} currentView={currentView} />}
      <main className="flex-1">
        {renderView()}
      </main>
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
