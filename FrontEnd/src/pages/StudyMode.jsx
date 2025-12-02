import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, ArrowRight, RotateCw, CheckCircle, AlertCircle } from 'lucide-react';

export default function StudyMode() {
  const { id } = useParams();
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const load = async () => {
      const data = await api.getCards(id);
      setCards(data);
    };
    load();
  }, [id]);

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      // Pequeno delay para a animação não quebrar
      setTimeout(() => setCurrentIndex(c => c + 1), 150);
    } else {
      setFinished(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(c => c - 1), 150);
    }
  };

  // Se o deck estiver vazio
  if (cards.length === 0) return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <AlertCircle size={48} className="text-yellow-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Deck Vazio</h2>
        <p className="text-slate-600 mb-6">Adicione alguns cards antes de estudar.</p>
        <Link to="/dashboard" className="text-indigo-600 font-bold hover:underline">Voltar ao Dashboard</Link>
      </div>
    </div>
  );

  // Tela de Finalização
  if (finished) return (
    <div className="min-h-screen bg-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl text-center max-w-md shadow-2xl">
        <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Parabéns!</h2>
        <p className="text-slate-600 mb-6">Você revisou todos os {cards.length} cards.</p>
        <Link 
          to="/dashboard" 
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition block"
        >
          Voltar ao Dashboard
        </Link>
      </div>
    </div>
  );

  const currentCard = cards[currentIndex];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Topo */}
      <div className="p-4 flex justify-between items-center max-w-2xl mx-auto w-full">
        <Link to="/dashboard" className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-medium">
          <ArrowLeft size={20} /> Sair
        </Link>
        <span className="font-bold text-slate-700">{currentIndex + 1} / {cards.length}</span>
      </div>

      {/* Área do Card */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className="relative w-full max-w-xl h-80 cursor-pointer transition-transform duration-500"
          style={{ 
            transformStyle: 'preserve-3d', 
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' 
          }}
        >
          {/* FRENTE */}
          <div 
            className="absolute inset-0 bg-white rounded-2xl shadow-xl flex flex-col items-center justify-center p-8 border-b-4 border-slate-200" 
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="absolute top-4 left-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Pergunta</span>
            <p className="text-2xl text-center font-medium text-slate-800">{currentCard.front}</p>
            <p className="absolute bottom-4 text-sm text-slate-400 flex items-center gap-2">
              <RotateCw size={14}/> Toque para virar
            </p>
          </div>

          {/* VERSO */}
          <div 
            className="absolute inset-0 bg-indigo-50 rounded-2xl shadow-xl flex flex-col items-center justify-center p-8 border-b-4 border-indigo-200" 
            style={{ 
              backfaceVisibility: 'hidden', 
              transform: 'rotateY(180deg)' 
            }}
          >
            <span className="absolute top-4 left-4 text-xs font-bold text-indigo-400 uppercase tracking-widest">Resposta</span>
            <p className="text-2xl text-center font-medium text-indigo-900">{currentCard.back}</p>
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className="max-w-xl mx-auto w-full p-8 grid grid-cols-2 gap-4">
        <button 
          onClick={handlePrev} 
          disabled={currentIndex === 0} 
          className="p-4 bg-white text-slate-700 rounded-xl shadow-sm border border-slate-200 disabled:opacity-50 flex justify-center items-center gap-2 font-bold hover:bg-slate-50 transition"
        >
          <ArrowLeft size={20} /> Anterior
        </button>
        <button 
          onClick={handleNext} 
          className="p-4 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700 flex justify-center items-center gap-2 font-bold transition transform active:scale-95"
        >
          Próximo <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}