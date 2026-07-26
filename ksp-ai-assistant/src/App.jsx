import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import ErrorBoundary from './components/common/ErrorBoundary';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import FIRs from './pages/FIRs';
import Criminals from './pages/Criminals';
import CrimeNetwork from './pages/CrimeNetwork';
import Analytics from './pages/Analytics';
import Chatbot from './pages/Chatbot';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

import './styles/layout.css';

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Master Shell Layout */}
              <Route path="/" element={<Layout />}>
                
                {/* Public Access Login Route */}
                <Route path="login" element={<Login />} />

                {/* Protected Private Routes Guarded by Catalyst Auth */}
                <Route
                  index
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="firs"
                  element={
                    <ProtectedRoute>
                      <FIRs />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="criminals"
                  element={
                    <ProtectedRoute>
                      <Criminals />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="network"
                  element={
                    <ProtectedRoute>
                      <CrimeNetwork />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="analytics"
                  element={
                    <ProtectedRoute>
                      <Analytics />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="chat"
                  element={
                    <ProtectedRoute>
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                {/* 404 Fallback */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
