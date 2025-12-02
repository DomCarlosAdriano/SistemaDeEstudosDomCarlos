const API_URL = 'http://localhost:3000';

// Função auxiliar para pegar o ID do usuário salvo no navegador
const getUserId = () => {
  const user = localStorage.getItem('flashdeck_user');
  if (!user) return null;
  return JSON.parse(user).id;
};

export const api = {
  // --- AUTENTICAÇÃO REAL (Agora conecta no Node -> Supabase) ---
  
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Falha no login');
    }
    
    return await response.json();
  },

  register: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Falha no cadastro');
    }
    
    return await response.json();
  },

  // --- DECKS (Com Identificação do Usuário) ---
  
  getDecks: async () => {
    const userId = getUserId();
    if (!userId) return []; // Se não tiver logado, não busca nada

    const response = await fetch(`${API_URL}/decks`, {
      headers: { 
        'user-id': userId // O servidor usa isso para filtrar seus decks
      }
    });
    return await response.json();
  },

  saveDeck: async (deck) => {
    const userId = getUserId();
    const response = await fetch(`${API_URL}/decks`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'user-id': userId // O servidor usa isso para saber quem é o dono
      },
      body: JSON.stringify(deck)
    });
    return await response.json();
  },

  deleteDeck: async (id) => {
    await fetch(`${API_URL}/decks/${id}`, { method: 'DELETE' });
  },

  // --- CARDS (Igual ao anterior) ---
  
  getCards: async (deckId) => {
    const response = await fetch(`${API_URL}/decks/${deckId}/cards`);
    return await response.json();
  },

  saveCard: async (deckId, card) => {
    const payload = { deck_id: deckId, ...card };
    const response = await fetch(`${API_URL}/cards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await response.json();
  },

  deleteCard: async (deckId, cardId) => {
    await fetch(`${API_URL}/cards/${cardId}`, { method: 'DELETE' });
  }
};