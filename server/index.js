const express = require('express');
const cors = require('cors');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'family-budget-secret-2024';
const DB_FILE = './database.json';

app.use(cors());
app.use(express.json());

// Простая JSON-based база
let db = { users: [], families: [], categories: [], transactions: [], challenges: [], challengeParticipants: [], subscriptions: [] };

// Загрузка/сохранение БД
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
  } catch (e) { console.log('New DB'); }
}
function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
loadDB();

// Категории по умолчанию
const defaultCategories = [
  { name: 'Продукты', icon: '🛒', color: '#4CAF50' },
  { name: 'Транспорт', icon: '🚗', color: '#2196F3' },
  { name: 'Развлечения', icon: '🎬', color: '#9C27B0' },
  { name: 'Рестораны', icon: '🍽️', color: '#FF9800' },
  { name: 'Одежда', icon: '👕', color: '#E91E63' },
  { name: 'Здоровье', icon: '💊', color: '#f44336' },
  { name: 'Дом', icon: '🏠', color: '#795548' },
  { name: 'Образование', icon: '📚', color: '#00BCD4' },
  { name: 'Подписки', icon: '📱', color: '#607D8B' },
  { name: 'Другое', icon: '📦', color: '#9E9E9E' }
];

// Middleware
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
};

// === AUTH ===
app.post('/api/register', async (req, res) => {
  const { email, password, name, familyCode } = req.body;
  try {
    if (familyCode) {
      const family = db.families.find(f => f.invite_code === familyCode);
      if (!family) return res.status(400).json({ error: 'Неверный код приглашения' });
      
      const hash = await bcrypt.hash(password, 10);
      const user = { id: Date.now(), email, password: hash, name, family_id: family.id, created_at: new Date().toISOString() };
      db.users.push(user);
      
      defaultCategories.forEach(cat => {
        db.categories.push({ id: Date.now() + Math.random(), ...cat, family_id: family.id });
      });
      
      saveDB();
      const token = jwt.sign({ id: user.id, familyId: family.id }, JWT_SECRET);
      return res.json({ token, familyId: family.id, name });
    } else {
      const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const hash = await bcrypt.hash(password, 10);
      
      const family = { id: Date.now(), name: 'Моя семья', invite_code: inviteCode, created_at: new Date().toISOString() };
      db.families.push(family);
      
      const user = { id: Date.now() + 1, email, password: hash, name, family_id: family.id, created_at: new Date().toISOString() };
      db.users.push(user);
      
      defaultCategories.forEach(cat => {
        db.categories.push({ id: Date.now() + Math.random(), ...cat, family_id: family.id });
      });
      
      saveDB();
      const token = jwt.sign({ id: user.id, familyId: family.id }, JWT_SECRET);
      res.json({ token, familyId: family.id, inviteCode, name });
    }
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(400).json({ error: 'Неверный email или пароль' });
  }
  const token = jwt.sign({ id: user.id, familyId: user.family_id }, JWT_SECRET);
  res.json({ token, name: user.name, familyId: user.family_id });
});

// === FAMILY ===
app.get('/api/family', auth, (req, res) => {
  const family = db.families.find(f => f.id === req.user.familyId);
  const members = db.users.filter(u => u.family_id === req.user.familyId).map(u => ({ id: u.id, name: u.name, avatar: u.avatar }));
  res.json({ ...family, members });
});

// === CATEGORIES ===
app.get('/api/categories', auth, (req, res) => {
  const categories = db.categories.filter(c => c.family_id === req.user.familyId);
  res.json(categories);
});

// === TRANSACTIONS ===
app.get('/api/transactions', auth, (req, res) => {
  const { month, year, blind } = req.query;
  let transactions = db.transactions
    .filter(t => db.users.find(u => u.id === t.user_id && u.family_id === req.user.familyId))
    .map(t => {
      const cat = db.categories.find(c => c.id === t.category_id);
      const user = db.users.find(u => u.id === t.user_id);
      return { ...t, category_name: cat?.name, category_icon: cat?.icon, category_color: cat?.color, user_name: user?.name };
    });
  
  if (month && year) {
    transactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year);
    });
  }
  
  if (blind === 'true') {
    transactions = transactions.filter(t => t.is_blind === 1);
  } else {
    transactions = transactions.filter(t => t.is_blind === 0 || t.user_id === req.user.id);
  }
  
  transactions.sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id);
  res.json(transactions);
});

app.post('/api/transactions', auth, (req, res) => {
  const { amount, category_id, description, is_blind, date } = req.body;
  const transaction = { id: Date.now(), user_id: req.user.id, amount, category_id, description, is_blind: is_blind ? 1 : 0, date: date || new Date().toISOString().split('T')[0], created_at: new Date().toISOString() };
  db.transactions.push(transaction);
  
  // Update challenge progress
  const activeChallenges = db.challenges.filter(c => 
    c.family_id === req.user.familyId && 
    c.category_id === category_id && 
    c.status === 'active' &&
    new Date(c.start_date) <= new Date() && new Date(c.end_date) >= new Date()
  );
  
  activeChallenges.forEach(ch => {
    const participant = db.challengeParticipants.find(p => p.challenge_id === ch.id && p.user_id === req.user.id);
    if (participant) participant.spent_amount = (participant.spent_amount || 0) + amount;
  });
  
  saveDB();
  res.json({ id: transaction.id });
});

// === CHALLENGES ===
app.get('/api/challenges', auth, (req, res) => {
  const challenges = db.challenges
    .filter(c => c.family_id === req.user.familyId)
    .map(c => {
      const participant = db.challengeParticipants.find(p => p.challenge_id === c.id && p.user_id === req.user.id);
      return { ...c, spent_amount: participant?.spent_amount || 0, points: participant?.points || 0 };
    });
  res.json(challenges.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

app.post('/api/challenges', auth, (req, res) => {
  const { title, category_id, target_amount, days } = req.body;
  const startDate = new Date().toISOString().split('T')[0];
  const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  const challenge = { id: Date.now(), family_id: req.user.familyId, title, category_id, target_amount, start_date: startDate, end_date: endDate, status: 'active', created_at: new Date().toISOString() };
  db.challenges.push(challenge);
  
  // Add all family members
  const familyUsers = db.users.filter(u => u.family_id === req.user.familyId);
  familyUsers.forEach(u => {
    db.challengeParticipants.push({ id: Date.now() + Math.random(), challenge_id: challenge.id, user_id: u.id, spent_amount: 0, points: 0 });
  });
  
  saveDB();
  res.json({ id: challenge.id });
});

// === STATS ===
app.get('/api/stats', auth, (req, res) => {
  const { month, year } = req.query;
  
  const familyTransactions = db.transactions.filter(t => {
    const user = db.users.find(u => u.id === t.user_id);
    return user?.family_id === req.user.familyId && t.is_blind === 0;
  }).filter(t => {
    if (!month || !year) return true;
    const d = new Date(t.date);
    return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year);
  });
  
  const byCategory = {};
  const byMember = {};
  
  familyTransactions.forEach(t => {
    const cat = db.categories.find(c => c.id === t.category_id);
    if (cat) {
      byCategory[cat.name] = (byCategory[cat.name] || 0) + t.amount;
      byCategory[cat.name + '_icon'] = cat.icon;
      byCategory[cat.name + '_color'] = cat.color;
    }
    const user = db.users.find(u => u.id === t.user_id);
    if (user) {
      byMember[user.name] = (byMember[user.name] || 0) + t.amount;
    }
  });
  
  const categoryList = Object.keys(byCategory).filter(k => !k.endsWith('_icon') && !k.endsWith('_color')).map(name => ({
    name, icon: byCategory[name + '_icon'], color: byCategory[name + '_color'], total: byCategory[name]
  }));
  
  const memberList = Object.keys(byMember).map(name => ({ name, total: byMember[name] }));
  const total = categoryList.reduce((sum, c) => sum + c.total, 0);
  
  res.json({ byCategory: categoryList, byMember: memberList, total });
});

// === USER ===
app.get('/api/me', auth, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  res.json({ id: user.id, name: user.name, email: user.email, avatar: user.avatar });
});

app.listen(PORT, () => {
  console.log(`Family Budget API running on http://localhost:${PORT}`);
});
