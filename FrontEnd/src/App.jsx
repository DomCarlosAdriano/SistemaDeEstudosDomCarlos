import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DeckDetail from './pages/DeckDetail';
import StudyMode from './pages/StudyMode';

// Componente de Rota Privada Melhorado
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  // 1. Enquanto verifica se o usuário existe no localStorage, mostra "Carregando..."
  // Isso evita que ele seja chutado para o login antes da hora.
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Carregando...</div>;
  }

  // 2. Se terminou de carregar e NÃO tem usuário, manda para o Login
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // 3. Se tem usuário, mostra a tela protegida
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rota Pública */}
          <Route path="/" element={<Login />} />

          {/* Rotas Protegidas */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/deck/:id" 
            element={
              <PrivateRoute>
                <DeckDetail />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/study/:id" 
            element={
              <PrivateRoute>
                <StudyMode />
              </PrivateRoute>
            } 
          />
          
          {/* Rota Coringa: Se digitar qualquer URL maluca, manda pro Login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}