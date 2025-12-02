import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Layers, X, AlertTriangle, User } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth(); // Pegamos o 'user' do contexto agora
  const [decks, setDecks] = useState([]);
  
  // Estados dos Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deckToDelete, setDeckToDelete] = useState(null);

  useEffect(() => {
    loadDecks();
  }, []);

  const loadDecks = async () => {
    try {
      const data = await api.getDecks();
      setDecks(data);
    } catch (error) {
      console.error("Erro ao carregar decks:", error);
    }
  };

  // --- Lógica de Criação ---
  const handleOpenModal = () => {
    setIsModalOpen(true);
    setNewDeckTitle('');
  };

  const handleCreateDeck = async (e) => {
    e.preventDefault();
    if (!newDeckTitle.trim()) return;

    await api.saveDeck({ title: newDeckTitle });
    setIsModalOpen(false);
    loadDecks();
  };

  // --- Lógica de Exclusão ---
  const handleDeleteClick = (id, title) => {
    setDeckToDelete({ id, title });
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteDeck = async () => {
    if (deckToDelete) {
      await api.deleteDeck(deckToDelete.id);
      setIsDeleteModalOpen(false);
      setDeckToDelete(null);
      loadDecks();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header com Identificação do Usuário */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-xl text-indigo-600">
             <Layers /> FlashDeck
          </div>
          
          <div className="flex items-center gap-4">
            {/* Mostra o email do usuário logado (Supabase Auth) */}
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
              <User size={16} />
              <span className="truncate max-w-[150px]">{user?.email}</span>
            </div>

            <button 
              onClick={logout} 
              className="text-sm text-red-500 hover:text-red-700 font-medium transition"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <h2 className="text-2xl font-bold text-slate-800">Meus Decks</h2>
          <button 
            onClick={handleOpenModal} 
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-200 transition transform active:scale-95"
          >
            <Plus size={20} /> Novo Deck
          </button>
        </div>

        {decks.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <Layers className="mx-auto text-slate-300 mb-4" size={48} />
            <p className="text-slate-500 text-lg">Você ainda não tem nenhum deck.</p>
            <p className="text-slate-400 text-sm mb-4">Seus decks são salvos na sua conta segura.</p>
            <button onClick={handleOpenModal} className="text-indigo-600 font-bold hover:underline">
              Criar o primeiro agora
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {decks.map(deck => (
              <div key={deck.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition group relative">
                
                <button 
                  onClick={() => handleDeleteClick(deck.id, deck.title)}
                  className="absolute top-4 right-4 text-slate-300 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition"
                  title="Excluir Deck"
                >
                  <Trash2 size={18} />
                </button>

                <div className="mb-4">
                  <h3 className="font-bold text-lg text-slate-800 mb-1 pr-8 truncate">{deck.title}</h3>
                  <p className="text-sm text-slate-500">{deck.card_count || 0} cartões</p>
                </div>

                <div className="flex gap-3 mt-4">
                  <Link 
                    to={`/study/${deck.id}`} 
                    className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium py-2 rounded-lg text-center transition"
                  >
                    Estudar
                  </Link>
                  <Link 
                    to={`/deck/${deck.id}`} 
                    className="px-4 py-2 border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-600 rounded-lg transition"
                  >
                    Editar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* --- MODAL DE NOVO DECK --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
            <div className="bg-indigo-600 p-4 flex justify-between items-center">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <Plus size={20} className="text-indigo-200"/> Novo Deck
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-indigo-200 hover:text-white transition">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateDeck} className="p-6">
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Nome do Deck
              </label>
              <input 
                autoFocus
                type="text"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition text-lg"
                placeholder="Ex: Inglês, Matemática..."
                value={newDeckTitle}
                onChange={e => setNewDeckTitle(e.target.value)}
              />
              <div className="flex justify-end gap-3 mt-8">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition transform active:scale-95"
                >
                  Criar Deck
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL DE EXCLUSÃO --- */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="text-red-600" size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Excluir Deck?</h3>
              <p className="text-slate-500 mb-6">
                Você tem certeza que deseja excluir o deck <span className="font-bold text-slate-800">"{deckToDelete?.title}"</span>?<br/>
                Todos os cards dentro dele serão perdidos permanentemente.
              </p>
              <div className="flex justify-center gap-3">
                <button 
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDeleteDeck}
                  className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition transform active:scale-95 flex items-center gap-2"
                >
                  <Trash2 size={18} /> Sim, Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}