import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Code-split AgentPanel into a separate bundle chunk loaded only when /agent is visited
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function AgentRoute() {
  const { token, role } = useAuth();
  if (!token) {
    return <Navigate to="/" replace />;
  }
  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }
  return (
    <Suspense fallback={<p className="status-msg">Loading agent tools…</p>}>
      <AgentPanel />
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NavBar />
        <main className="container">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/agent" element={<AgentRoute />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
