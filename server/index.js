require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';
const DB_FILE = process.env.DB_FILE || './database.json';

app.use(cors());
app.use(express.json());

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 20,
  message: { error: 'Слишком много попыток. Попробуйте через 15 минут.' }
});

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 минута
  max: 100,
  message: { error: 'Слишком много запросов.' }
});

app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);
app.use('/api/', apiLimiter);

// === БД ===
let db = {
  users: [],
  families: [],
  categories: [],
  transactions: [],
  challenges: [],
  challengeParticipants: [],
  subscriptions: []
};

function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Ошибка загрузки БД:', e.message);
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error('Ошибка сохранения БД:', e.message);
  }
}

// Уникальный ID без коллизий
let _idCounter = Date.now();
function newId() {
  return ++_idCounter;
}

loadDB();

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

// === ВАЛИДАЦИЯ ===
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

// === AUTH MIDDLEWARE ===
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Нет авторизации' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Токен недействителен' });
  }
};

// === AUTH ===
app.post('/api/register', async (req, res) => {
  const { email, password, name, familyCode } = req.body;

  // Валидация
  if (!email || !validateEmail(email)) return res.status(400).json({ error: 'Неверный формат email' });
  if (!validatePassword(password)) return res.status(400).json({ error: 'Пароль должен быть минимум 6 символов' });
  if (!name || name.trim().length < 2) return res.status(400).json({ error: 'Имя слишком короткое' });

  // Проверка дублирования email
  if (db.users.find(u => u.email === email.toLowerCase())) {
    return res.status(400).json({ error: 'Email уже зарегистрирован' });
  }

  try {
    const hash = await bcrypt.hash(password, 12);

    if (familyCode) {
      // Присоединение к существующей семье
      const family = db.families.find(f => f.invite_code === familyCode.toUpperCase());
      if (!family) return res.status(400).json({ error: 'Неверный код приглашения' });

      const user = {
        id: newId(),
        email: email.toLowerCase(),
        password: hash,
        name: name.trim(),
        family_id: family.id,
        created_at: new Date().toISOString()
      };
      db.users.push(user);
      saveDB();

      const token = jwt.sign({ id: user.id, familyId: family.id }, JWT_SECRET, { expiresIn: '30d' });
      return res.json({ token, familyId: family.id, name: user.name });

    } else {
      // Создание новой семьи
      const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

      const family = {
        id: newId(),
        name: 'Моя семья',
        invite_code: inviteCode,
        created_at: new Date().toISOString()
      };
      db.families.push(family);

      const user = {
        id: newId(),
        email: email.toLowerCase(),
        password: hash,
        name: name.trim(),
        family_id: family.id,
        created_at: new Date().toISOString()
      };
      db.users.push(user);

      // Категории добавляются ТОЛЬКО при создании новой семьи
      defaultCategories.forEach(cat => {
        db.categories.push({ id: newId(), ...cat, family_id: family.id });
      });

      saveDB();

      const token = jwt.sign({ id: user.id, familyId: family.id }, JWT_SECRET, { expiresIn: '30d' });
      res.json({ token, familyId: family.id, inviteCode, name: user.name });
    }
  } catch (e) {
    console.error('Register error:', e);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return res.status(400).json({ error: 'Email и пароль обязательны' });

  const user = db.users.find(u => u.email === email.toLowerCase());
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(400).json({ error: 'Неверный email или пароль' });
  }

  const token = jwt.sign({ id: user.id, familyId: user.family_id }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, name: user.name, familyId: user.family_id });
});

// === FAMILY ===
app.get('/api/family', auth, (req, res) => {
  const family = db.families.find(f => f.id === req.user.familyId);
  if (!family) return res.status(404).json({ error: 'Семья не найдена' });
  const members = db.users
    .filter(u => u.family_id === req.user.familyId)
    .map(u => ({ id: u.id, name: u.name, avatar: u.avatar }));
  res.json({ ...family, members });
});

// === CATEGORIES ===
app.get('/api/categories', auth, (req, res) => {
  res.json(db.categories.filter(c => c.family_id === req.user.familyId));
});

// === TRANSACTIONS ===
app.get('/api/transactions', auth, (req, res) => {
  const { month, year } = req.query;

  let transactions = db.transactions
    .filter(t => {
      const user = db.users.find(u => u.id === t.user_id);
      return user?.family_id === req.user.familyId;
    })
    .filter(t => {
      // Слепые транзакции видны только автору
      if (t.is_blind === 1 && t.user_id !== req.user.id) return false;
      return true;
    })
    .map(t => {
      const cat = db.categories.find(c => c.id === t.category_id);
      const user = db.users.find(u => u.id === t.user_id);
      return {
        ...t,
        category_name: cat?.name,
        category_icon: cat?.icon,
        category_color: cat?.color,
        user_name: user?.name
      };
    });

  if (month && year) {
    transactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year);
    });
  }

  transactions.sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id);
  res.json(transactions);
});

app.post('/api/transactions', auth, (req, res) => {
  const { amount, category_id, description, is_blind, date } = req.body;

  // Валидация
  if (!amount || isNaN(amount) || Number(amount) <= 0) {
    return res.status(400).json({ error: 'Неверная сумма' });
  }
  if (!category_id) {
    return res.status(400).json({ error: 'Выберите категорию' });
  }

  // Проверяем что категория принадлежит семье
  const category = db.categories.find(c => c.id === category_id && c.family_id === req.user.familyId);
  if (!category) return res.status(400).json({ error: 'Категория не найдена' });

  const transaction = {
    id: newId(),
    user_id: req.user.id,
    amount: Number(amount),
    category_id,
    description: description?.trim() || '',
    is_blind: is_blind ? 1 : 0,
    date: date || new Date().toISOString().split('T')[0],
    created_at: new Date().toISOString()
  };
  db.transactions.push(transaction);

  // Обновляем прогресс челленджей
  const now = new Date();
  db.challenges
    .filter(c =>
      c.family_id === req.user.familyId &&
      c.category_id === category_id &&
      c.status === 'active' &&
      new Date(c.start_date) <= now &&
      new Date(c.end_date) >= now
    )
    .forEach(ch => {
      const participant = db.challengeParticipants.find(
        p => p.challenge_id === ch.id && p.user_id === req.user.id
      );
      if (participant) participant.spent_amount = (participant.spent_amount || 0) + Number(amount);
    });

  saveDB();
  res.json({ id: transaction.id });
});

app.delete('/api/transactions/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.transactions.findIndex(t => t.id === id && t.user_id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Транзакция не найдена' });
  db.transactions.splice(idx, 1);
  saveDB();
  res.json({ ok: true });
});

// === CHALLENGES ===
app.get('/api/challenges', auth, (req, res) => {
  const challenges = db.challenges
    .filter(c => c.family_id === req.user.familyId)
    .map(c => {
      const participant = db.challengeParticipants.find(
        p => p.challenge_id === c.id && p.user_id === req.user.id
      );
      return {
        ...c,
        spent_amount: participant?.spent_amount || 0,
        points: participant?.points || 0
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  res.json(challenges);
});

app.post('/api/challenges', auth, (req, res) => {
  const { title, category_id, target_amount, days } = req.body;

  if (!title?.trim()) return res.status(400).json({ error: 'Название обязательно' });
  if (!target_amount || isNaN(target_amount) || Number(target_amount) <= 0) {
    return res.status(400).json({ error: 'Неверная целевая сумма' });
  }
  if (!days || isNaN(days) || Number(days) < 1 || Number(days) > 365) {
    return res.status(400).json({ error: 'Укажите количество дней (1-365)' });
  }

  const startDate = new Date().toISOString().split('T')[0];
  const endDate = new Date(Date.now() + Number(days) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const challenge = {
    id: newId(),
    family_id: req.user.familyId,
    title: title.trim(),
    category_id,
    target_amount: Number(target_amount),
    start_date: startDate,
    end_date: endDate,
    status: 'active',
    created_at: new Date().toISOString()
  };
  db.challenges.push(challenge);

  db.users
    .filter(u => u.family_id === req.user.familyId)
    .forEach(u => {
      db.challengeParticipants.push({
        id: newId(),
        challenge_id: challenge.id,
        user_id: u.id,
        spent_amount: 0,
        points: 0
      });
    });

  saveDB();
  res.json({ id: challenge.id });
});

// === STATS ===
app.get('/api/stats', auth, (req, res) => {
  const { month, year } = req.query;

  const familyTransactions = db.transactions
    .filter(t => {
      const user = db.users.find(u => u.id === t.user_id);
      return user?.family_id === req.user.familyId && t.is_blind === 0;
    })
    .filter(t => {
      if (!month || !year) return true;
      const d = new Date(t.date);
      return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year);
    });

  const byCategory = {};
  const byMember = {};

  familyTransactions.forEach(t => {
    const cat = db.categories.find(c => c.id === t.category_id);
    if (cat) {
      if (!byCategory[cat.id]) {
        byCategory[cat.id] = { name: cat.name, icon: cat.icon, color: cat.color, total: 0 };
      }
      byCategory[cat.id].total += t.amount;
    }
    const user = db.users.find(u => u.id === t.user_id);
    if (user) {
      if (!byMember[user.id]) byMember[user.id] = { name: user.name, total: 0 };
      byMember[user.id].total += t.amount;
    }
  });

  const categoryList = Object.values(byCategory).sort((a, b) => b.total - a.total);
  const memberList = Object.values(byMember);
  const total = categoryList.reduce((sum, c) => sum + c.total, 0);

  res.json({ byCategory: categoryList, byMember: memberList, total });
});

// === USER ===
app.get('/api/me', auth, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
  res.json({ id: user.id, name: user.name, email: user.email, avatar: user.avatar });
});

// Health check
app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`✅ Family Budget API запущен на http://localhost:${PORT}`);
  console.log(`🔐 JWT secret: ${JWT_SECRET === 'change-me-in-production' ? '⚠️ дефолтный (смените в .env!)' : 'из .env'}`);
});
