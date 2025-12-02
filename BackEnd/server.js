require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// --- ROTAS DE AUTENTICAÇÃO (NOVO) ---

// 1. Cadastro de Usuário
app.post('/auth/register', async (req, res) => {
  const { email, password } = req.body;
  
  // O Supabase Auth já faz o hash da senha automaticamente
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) return res.status(400).json({ error: error.message });
  res.json({ user: data.user, session: data.session });
});

// 2. Login de Usuário
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return res.status(401).json({ error: "E-mail ou senha incorretos" });
  res.json({ user: data.user, session: data.session });
});

// --- ROTAS DE DADOS (ATUALIZADAS PARA USAR USER_ID) ---

// 3. Listar Decks (Agora filtra pelo user_id recebido no header)
app.get('/decks', async (req, res) => {
  const userId = req.headers['user-id']; // O Front deve enviar isso
  if (!userId) return res.status(401).json({ error: 'Usuário não identificado' });

  const { data, error } = await supabase
    .from('decks')
    .select('*, cards(count)')
    .eq('user_id', userId); // Filtra apenas decks deste usuário

  if (error) return res.status(500).json({ error: error.message });
  
  const formatted = data.map(deck => ({
    ...deck,
    card_count: deck.cards[0]?.count || 0
  }));

  res.json(formatted);
});

// 4. Criar Deck (Salva com o user_id)
app.post('/decks', async (req, res) => {
  const { title } = req.body;
  const userId = req.headers['user-id'];

  if (!title) return res.status(400).json({ error: 'Título obrigatório' });
  if (!userId) return res.status(401).json({ error: 'Usuário não logado' });

  const { data, error } = await supabase
    .from('decks')
    .insert([{ title, user_id: userId }]) // Salva o dono do deck
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data[0]);
});

// 5. Apagar Deck
app.delete('/decks/:id', async (req, res) => {
  const { id } = req.params;
  // Apaga cards primeiro (segurança)
  await supabase.from('cards').delete().eq('deck_id', id);
  const { error } = await supabase.from('decks').delete().eq('id', id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Deck apagado' });
});

// 6. Listar Cards (Sem alteração)
app.get('/decks/:id/cards', async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase.from('cards').select('*').eq('deck_id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 7. Criar Card (Sem alteração)
app.post('/cards', async (req, res) => {
  const { deck_id, front, back } = req.body;
  const { data, error } = await supabase.from('cards').insert([{ deck_id, front, back }]).select();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data[0]);
});

// 8. Apagar Card (Sem alteração)
app.delete('/cards/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('cards').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Card removido' });
});

app.listen(port, () => {
  console.log(`🔥 Servidor Seguro rodando em http://localhost:${port}`);
});