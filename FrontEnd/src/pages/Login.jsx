import { useState, useEffect } from 'react'; // Adicionado useEffect
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // Importante para o redirecionamento

export default function Login() {
  const { login, user } = useAuth(); // Pegamos o user também
  const navigate = useNavigate(); // Hook de navegação
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Se o usuário já estiver logado, manda pro Dashboard automaticamente
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      console.log(isLogin ? "Tentando Login..." : "Tentando Cadastro...");
      
      let response;
      if (isLogin) {
        response = await api.login(email, password);
      } else {
        // Se der erro aqui, é porque o api.js não foi atualizado
        if (!api.register) throw new Error("Função register não encontrada na API");
        response = await api.register(email, password);
      }
      
      console.log("Sucesso:", response);
      login(response.user);
      navigate('/dashboard'); // Força a ida para o dashboard

    } catch (error) {
      console.error(error);
      alert("Erro ao processar: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
                <Layers className="text-indigo-600" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-slate-800">FlashDeck</h1>
            <p className="text-slate-500 mt-2">
              {isLogin ? 'Bem-vindo de volta!' : 'Crie sua conta grátis'}
            </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            type="email" 
            placeholder="E-mail" 
            value={email} 
            onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
            required
          />
          <input 
            type="password" 
            placeholder="Senha" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
            required
          />
          <button 
            type="submit" 
            disabled={isLoading} 
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition transform active:scale-95 flex justify-center"
          >
            {isLoading ? 'Processando...' : (isLogin ? 'Entrar' : 'Criar Conta')}
          </button>
        </form>

        <div className="mt-6 text-center pt-6 border-t border-slate-100">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium hover:underline"
          >
            {isLogin ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Faça Login'}
          </button>
        </div>
      </div>
    </div>
  );
}