import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, PlusCircle, Trash2, Save, X } from 'lucide-react';

export default function DeckDetail() {
  const { id } = useParams(); // Pega o ID da URL
  const navigate = useNavigate();
  const [deck, setDeck] = useState({ title: 'Carregando...' });
  const [cards, setCards] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    // Busca dados do deck para mostrar o título
    const decks = await api.getDecks();
    const currentDeck = decks.find(d => d.id === id);
    if (currentDeck) setDeck(currentDeck);
    
    // Busca os cards
    const deckCards = await api.getCards(id);
    setCards(deckCards);
  };

  const handleSaveCard = async (e) => {
    e.preventDefault();
    if (!front || !back) return;
    
    await api.saveCard(id, { front, back });
    setFront('');
    setBack('');
    setIsAdding(false);
    loadData();
  };

  const handleDeleteCard = async (cardId) => {
    if (confirm('Tem certeza que deseja apagar este card?')) {
      await api.deleteCard(id, cardId);
      loadData();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10 p-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition">
            <ArrowLeft className="text-slate-600" size={20} />
          </Link>
          <h1 className="text-xl font-bold text-slate-800 flex-1">{deck.title}</h1>
          <span className="text-sm text-slate-500">{cards.length} cards</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4">
        {/* Formulário de Adicionar Card */}
        {isAdding ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 mb-6">
            <h3 className="font-bold text-indigo-900 mb-4">Novo Flashcard</h3>
            <form onSubmit={handleSaveCard} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Frente (Pergunta)</label>
                <textarea 
                  value={front} onChange={e => setFront(e.target.value)}
                  className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 h-20 resize-none"
                  placeholder="Pergunta..."
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Verso (Resposta)</label>
                <textarea 
                  value={back} onChange={e => setBack(e.target.value)}
                  className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 h-20 resize-none"
                  placeholder="Resposta..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <button 
                  type="button" onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                >
                  <Save size={18} /> Salvar
                </button>
              </div>
            </form>
          </div>
        ) : (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full py-4 border-2 border-dashed border-indigo-200 rounded-xl text-indigo-600 font-bold hover:bg-indigo-50 transition mb-6 flex items-center justify-center gap-2"
          >
            <PlusCircle /> Adicionar Card
          </button>
        )}

        {/* Lista de Cards */}
        <div className="space-y-4">
          {cards.map((card, index) => (
            <div key={card.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex gap-4">
              <span className="bg-slate-100 px-3 py-1 rounded-lg text-xs font-bold h-fit text-slate-500">
                #{index + 1}
              </span>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">Frente</p>
                  <p className="text-slate-800">{card.front}</p>
                </div>
                <div className="md:border-l md:border-slate-100 md:pl-4">
                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">Verso</p>
                  <p className="text-slate-600">{card.back}</p>
                </div>
              </div>
              <button 
                onClick={() => handleDeleteCard(card.id)}
                className="text-slate-300 hover:text-red-500 transition self-start"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
