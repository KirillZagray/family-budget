import React, { useState, useEffect } from 'react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const styles = {
  container: { maxWidth: '480px', margin: '0 auto', minHeight: '100vh', background: '#fff' },
  header: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', padding: '20px', color: '#fff', borderRadius: '0 0 24px 24px' },
  headerTitle: { fontSize: '24px', fontWeight: '700', marginBottom: '4px' },
  headerSubtitle: { fontSize: '14px', opacity: 0.9 },
  card: { background: '#fff', borderRadius: '16px', padding: '16px', margin: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' },
  input: { width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '16px', marginBottom: '12px', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' },
  inputError: { borderColor: '#ef4444' },
  button: { width: '100%', padding: '14px', borderRadius: '12px', border: 'none', fontSize: '16px', fontWeight: '600', cursor: 'pointer', transition: 'transform 0.1s, opacity 0.2s' },
  buttonPrimary: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff' },
  buttonSecondary: { background: '#f1f5f9', color: '#475569' },
  buttonDanger: { background: '#fee2e2', color: '#ef4444' },
  label: { fontSize: '13px', color: '#64748b', fontWeight: '500', marginBottom: '6px', display: 'block' },
  errorMsg: { fontSize: '12px', color: '#ef4444', marginBottom: '8px', marginTop: '-8px' },
  tab: { flex: 1, padding: '12px', textAlign: 'center', fontSize: '14px', fontWeight: '500', color: '#94a3b8', cursor: 'pointer', borderBottom: '2px solid transparent' },
  tabActive: { color: '#6366f1', borderBottomColor: '#6366f1' },
  amount: { fontSize: '32px', fontWeight: '700', color: '#1e293b' },
  amountSmall: { fontSize: '14px', color: '#64748b' },
  categoryItem: { display: 'flex', alignItems: 'center', padding: '12px', borderRadius: '12px', marginBottom: '8px', cursor: 'pointer' },
  categoryIcon: { fontSize: '24px', marginRight: '12px' },
  categoryName: { flex: 1, fontSize: '15px', fontWeight: '500' },
  categoryAmount: { fontSize: '15px', fontWeight: '600', color: '#1e293b' },
  transaction: { display: 'flex', alignItems: 'center', padding: '12px', borderBottom: '1px solid #f1f5f9' },
  transactionIcon: { width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginRight: '12px', flexShrink: 0 },
  transactionInfo: { flex: 1, minWidth: 0 },
  transactionDesc: { fontSize: '15px', fontWeight: '500', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  transactionDate: { fontSize: '13px', color: '#94a3b8' },
  transactionAmount: { fontSize: '16px', fontWeight: '600', marginLeft: '8px', flexShrink: 0 },
  challenge: { background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', borderRadius: '16px', padding: '16px', margin: '16px', border: '1px solid #bae6fd' },
  challengeTitle: { fontSize: '16px', fontWeight: '600', color: '#0369a1', marginBottom: '8px' },
  challengeProgress: { height: '8px', background: '#e0f2fe', borderRadius: '4px', overflow: 'hidden', marginBottom: '8px' },
  challengeBar: { height: '100%', borderRadius: '4px', transition: 'width 0.3s' },
  challengeStats: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#0369a1' },
  badge: { display: 'inline-block', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  badgeSuccess: { background: '#dcfce7', color: '#166534' },
  switch: { position: 'relative', width: '44px', height: '24px', background: '#e2e8f0', borderRadius: '12px', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0 },
  switchOn: { background: '#6366f1' },
  switchKnob: { position: 'absolute', top: '2px', left: '2px', width: '20px', height: '20px', background: '#fff', borderRadius: '50%', transition: 'transform 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' },
  switchKnobOn: { transform: 'translateX(20px)' },
  fab: { position: 'fixed', bottom: '24px', right: '24px', width: '56px', height: '56px', borderRadius: '16px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', color: '#fff', boxShadow: '0 4px 16px rgba(99,102,241,0.4)', cursor: 'pointer', border: 'none' },
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 100 },
  modalContent: { background: '#fff', borderRadius: '24px 24px 0 0', padding: '24px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflow: 'auto' },
  modalTitle: { fontSize: '20px', fontWeight: '700', marginBottom: '20px', textAlign: 'center' },
  row: { display: 'flex', gap: '12px' },
  col: { flex: 1 },
  loading: { textAlign: 'center', padding: '40px', color: '#94a3b8' },
};

// === HELPERS ===
function apiFetch(path, options = {}, token) {
  return fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  }).then(async r => {
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Ошибка сервера');
    return data;
  });
}

// === MAIN APP ===
function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [view, setView] = useState('home');
  const [family, setFamily] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [stats, setStats] = useState({ byCategory: [], byMember: [], total: 0 });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (token) loadData();
  }, [token, month, year]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fam, cats, trans, chals, st] = await Promise.all([
        apiFetch('/family', {}, token),
        apiFetch('/categories', {}, token),
        apiFetch(`/transactions?month=${month}&year=${year}`, {}, token),
        apiFetch('/challenges', {}, token),
        apiFetch(`/stats?month=${month}&year=${year}`, {}, token),
      ]);
      setFamily(fam);
      setCategories(cats);
      setTransactions(trans);
      setChallenges(chals);
      setStats(st);
    } catch (e) {
      if (e.message === 'Токен недействителен') {
        localStorage.removeItem('token');
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email, password) => {
    const data = await apiFetch('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem('token', data.token);
    setToken(data.token);
  };

  const handleRegister = async (email, password, name, familyCode) => {
    const data = await apiFetch('/register', { method: 'POST', body: JSON.stringify({ email, password, name, familyCode: familyCode || undefined }) });
    localStorage.setItem('token', data.token);
    setToken(data.token);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const addTransaction = async (amount, category_id, description, is_blind) => {
    await apiFetch('/transactions', {
      method: 'POST',
      body: JSON.stringify({ amount, category_id, description, is_blind, date: new Date().toISOString().split('T')[0] }),
    }, token);
    setShowAddModal(false);
    loadData();
  };

  const deleteTransaction = async (id) => {
    if (!window.confirm('Удалить транзакцию?')) return;
    await apiFetch(`/transactions/${id}`, { method: 'DELETE' }, token);
    loadData();
  };

  const createChallenge = async (title, category_id, target_amount, days) => {
    await apiFetch('/challenges', {
      method: 'POST',
      body: JSON.stringify({ title, category_id, target_amount, days }),
    }, token);
    setShowChallengeModal(false);
    loadData();
  };

  if (!token) return <Auth onLogin={handleLogin} onRegister={handleRegister} />;

  return (
    <div style={styles.container}>
      <Header family={family} onLogout={handleLogout} />

      <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9' }}>
        {[['home', 'Расходы'], ['stats', 'Статистика'], ['challenges', 'Челленджи 🏆']].map(([v, label]) => (
          <div key={v} style={{ ...styles.tab, ...(view === v ? styles.tabActive : {}) }} onClick={() => setView(v)}>
            {label}
          </div>
        ))}
      </div>

      {loading && <div style={styles.loading}>Загрузка...</div>}

      {!loading && view === 'home' && (
        <>
          <div style={styles.card}>
            <div style={styles.amountSmall}>Потрачено в {new Date(year, month - 1).toLocaleString('ru', { month: 'long', year: 'numeric' })}</div>
            <div style={styles.amount}>{stats.total.toLocaleString()} ₽</div>
          </div>

          {stats.byCategory.length > 0 && (
            <div style={{ padding: '0 16px' }}>
              <div style={styles.label}>По категориям</div>
              {stats.byCategory.slice(0, 5).map(cat => (
                <div key={cat.name} style={styles.categoryItem}>
                  <span style={styles.categoryIcon}>{cat.icon}</span>
                  <span style={styles.categoryName}>{cat.name}</span>
                  <span style={styles.categoryAmount}>{cat.total.toLocaleString()} ₽</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ padding: '16px', paddingBottom: '80px' }}>
            <div style={styles.label}>Последние операции</div>
            {transactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>💸</div>
                <p>Нет операций за этот месяц</p>
              </div>
            ) : (
              transactions.slice(0, 15).map(t => (
                <div key={t.id} style={styles.transaction}>
                  <div style={{ ...styles.transactionIcon, background: (t.category_color || '#6366f1') + '22' }}>
                    {t.category_icon}
                  </div>
                  <div style={styles.transactionInfo}>
                    <div style={styles.transactionDesc}>{t.description || t.category_name}</div>
                    <div style={styles.transactionDate}>
                      {t.user_name} • {new Date(t.date).toLocaleDateString('ru')}
                      {t.is_blind === 1 && ' 🤫'}
                    </div>
                  </div>
                  <div style={{ ...styles.transactionAmount, color: '#ef4444' }}>
                    -{t.amount.toLocaleString()} ₽
                  </div>
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#cbd5e1', marginLeft: '8px', padding: '4px' }}
                    title="Удалить"
                  >×</button>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {!loading && view === 'stats' && (
        <StatsView stats={stats} month={month} year={year} setMonth={setMonth} setYear={setYear} />
      )}

      {!loading && view === 'challenges' && (
        <ChallengesView challenges={challenges} onCreate={() => setShowChallengeModal(true)} />
      )}

      <button style={styles.fab} onClick={() => setShowAddModal(true)}>+</button>

      {showAddModal && (
        <AddTransactionModal categories={categories} onClose={() => setShowAddModal(false)} onAdd={addTransaction} />
      )}
      {showChallengeModal && (
        <CreateChallengeModal categories={categories} onClose={() => setShowChallengeModal(false)} onCreate={createChallenge} />
      )}
    </div>
  );
}

// === AUTH ===
function Auth({ onLogin, onRegister }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [familyCode, setFamilyCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await onLogin(email, password);
      } else {
        await onRegister(email, password, name, familyCode || null);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: '#f8fafc' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '56px', marginBottom: '16px' }}>💰</div>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>Family Budget</h1>
        <p style={{ color: '#64748b' }}>Управляй семейным бюджетом вместе</p>
      </div>

      <div style={styles.card}>
        {error && (
          <div style={{ background: '#fee2e2', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input style={styles.input} placeholder="Ваше имя" value={name} onChange={e => setName(e.target.value)} required minLength={2} />
          )}
          <input style={styles.input} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input style={styles.input} type="password" placeholder="Пароль (минимум 6 символов)" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
          {!isLogin && (
            <input style={styles.input} placeholder="Код семьи (если вступаешь)" value={familyCode} onChange={e => setFamilyCode(e.target.value)} />
          )}

          <button type="submit" style={{ ...styles.button, ...styles.buttonPrimary, marginBottom: '12px', opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Загрузка...' : isLogin ? 'Войти' : 'Создать семью'}
          </button>
          <button type="button" style={{ ...styles.button, ...styles.buttonSecondary }} onClick={() => { setIsLogin(!isLogin); setError(''); }}>
            {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
          </button>
        </form>
      </div>
    </div>
  );
}

// === HEADER ===
function Header({ family, onLogout }) {
  return (
    <div style={{ ...styles.header, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={styles.headerTitle}>💰 Family Budget</div>
        {family && <div style={styles.headerSubtitle}>Семья: {family.name} • Код: <strong>{family.invite_code}</strong></div>}
      </div>
      <button onClick={onLogout} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px' }}>
        Выйти
      </button>
    </div>
  );
}

// === STATS ===
function StatsView({ stats, month, year, setMonth, setYear }) {
  const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];

  return (
    <div style={{ padding: '16px', paddingBottom: '80px' }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <select style={{ ...styles.input, marginBottom: 0 }} value={month} onChange={e => setMonth(Number(e.target.value))}>
          {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select style={{ ...styles.input, marginBottom: 0 }} value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div style={styles.card}>
        <div style={styles.amountSmall}>Всего потрачено</div>
        <div style={{ ...styles.amount }}>{stats.total.toLocaleString()} ₽</div>
      </div>

      {stats.byCategory.length > 0 && (
        <div style={styles.card}>
          <div style={styles.label}>По категориям</div>
          {stats.byCategory.map(cat => (
            <div key={cat.name} style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>{cat.icon} {cat.name}</span>
                <span style={{ fontWeight: '600' }}>{cat.total.toLocaleString()} ₽</span>
              </div>
              <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px' }}>
                <div style={{ height: '100%', width: `${stats.total > 0 ? (cat.total / stats.total) * 100 : 0}%`, background: cat.color || '#6366f1', borderRadius: '3px', transition: 'width 0.5s' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {stats.byMember.length > 0 && (
        <div style={styles.card}>
          <div style={styles.label}>По участникам</div>
          {stats.byMember.map(member => (
            <div key={member.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span>{member.name}</span>
              <span style={{ fontWeight: '600' }}>{member.total.toLocaleString()} ₽</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// === CHALLENGES ===
function ChallengesView({ challenges, onCreate }) {
  const active = challenges.filter(c => c.status === 'active');
  const finished = challenges.filter(c => c.status !== 'active');

  return (
    <div style={{ padding: '16px', paddingBottom: '80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Семейные челленджи 🏆</h2>
        <button style={{ ...styles.button, width: 'auto', padding: '8px 16px', ...styles.buttonPrimary }} onClick={onCreate}>
          + Создать
        </button>
      </div>

      {active.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎯</div>
          <p style={{ fontWeight: '500' }}>Нет активных челленджей</p>
          <p style={{ fontSize: '14px', marginTop: '8px' }}>Создай первый и соревнуйся с семьёй!</p>
        </div>
      ) : (
        active.map(ch => {
          const progress = ch.target_amount > 0 ? Math.min(100, (ch.spent_amount / ch.target_amount) * 100) : 0;
          const isOver = ch.spent_amount > ch.target_amount;
          const daysLeft = Math.max(0, Math.ceil((new Date(ch.end_date) - new Date()) / (1000 * 60 * 60 * 24)));

          return (
            <div key={ch.id} style={styles.challenge}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={styles.challengeTitle}>{ch.title}</div>
                <span style={{ fontSize: '12px', color: '#64748b' }}>🕐 {daysLeft} дн.</span>
              </div>
              <div style={styles.challengeProgress}>
                <div style={{
                  ...styles.challengeBar,
                  width: `${progress}%`,
                  background: isOver ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #22c55e, #10b981)'
                }} />
              </div>
              <div style={styles.challengeStats}>
                <span>Потрачено: <strong>{ch.spent_amount.toLocaleString()} ₽</strong></span>
                <span>Цель: {ch.target_amount.toLocaleString()} ₽</span>
              </div>
              {!isOver && (
                <div style={{ marginTop: '8px' }}>
                  <span style={{ ...styles.badge, ...styles.badgeSuccess }}>✅ В рамках бюджета!</span>
                </div>
              )}
            </div>
          );
        })
      )}

      {finished.length > 0 && (
        <>
          <h3 style={{ fontSize: '15px', fontWeight: '600', margin: '24px 0 12px', color: '#94a3b8' }}>Завершённые</h3>
          {finished.map(ch => (
            <div key={ch.id} style={{ ...styles.card, opacity: 0.6, margin: '0 0 8px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '500' }}>{ch.title}</span>
                <span style={{ fontSize: '13px', color: '#64748b' }}>{ch.spent_amount.toLocaleString()} / {ch.target_amount.toLocaleString()} ₽</span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// === ADD TRANSACTION MODAL ===
function AddTransactionModal({ categories, onClose, onAdd }) {
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id);
  const [description, setDescription] = useState('');
  const [isBlind, setIsBlind] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return setError('Введите корректную сумму больше 0');
    }
    if (!categoryId) {
      return setError('Выберите категорию');
    }
    setLoading(true);
    try {
      await onAdd(Number(amount), categoryId, description, isBlind);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalTitle}>Добавить расход</div>
        <form onSubmit={handleSubmit}>
          {error && <div style={{ background: '#fee2e2', color: '#ef4444', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' }}>{error}</div>}

          <input
            style={{ ...styles.input, fontSize: '28px', textAlign: 'center', fontWeight: '700' }}
            type="number"
            placeholder="0 ₽"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            autoFocus
          />

          <div style={styles.label}>Категория</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
            {categories.map(cat => (
              <div
                key={cat.id}
                onClick={() => setCategoryId(cat.id)}
                style={{
                  padding: '10px 4px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer',
                  background: categoryId === cat.id ? cat.color + '22' : '#f8fafc',
                  border: `2px solid ${categoryId === cat.id ? cat.color : 'transparent'}`,
                  transition: 'all 0.15s'
                }}
              >
                <div style={{ fontSize: '22px' }}>{cat.icon}</div>
                <div style={{ fontSize: '10px', marginTop: '4px', lineHeight: '1.2' }}>{cat.name}</div>
              </div>
            ))}
          </div>

          <input style={styles.input} placeholder="Описание (необязательно)" value={description} onChange={e => setDescription(e.target.value)} maxLength={100} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '12px', background: '#f8fafc', borderRadius: '12px' }}>
            <div>
              <div style={{ fontWeight: '500', marginBottom: '2px' }}>🤫 Слепой режим</div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Скрыто от остальных (для подарков)</div>
            </div>
            <div style={{ ...styles.switch, ...(isBlind ? styles.switchOn : {}) }} onClick={() => setIsBlind(!isBlind)}>
              <div style={{ ...styles.switchKnob, ...(isBlind ? styles.switchKnobOn : {}) }} />
            </div>
          </div>

          <div style={{ height: '12px' }} />
          <button type="submit" style={{ ...styles.button, ...styles.buttonPrimary, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Сохраняем...' : 'Добавить'}
          </button>
        </form>
      </div>
    </div>
  );
}

// === CREATE CHALLENGE MODAL ===
function CreateChallengeModal({ categories, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id);
  const [targetAmount, setTargetAmount] = useState('');
  const [days, setDays] = useState(7);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) return setError('Введите название челленджа');
    if (!targetAmount || isNaN(targetAmount) || Number(targetAmount) <= 0) return setError('Введите корректную целевую сумму');
    if (!days || isNaN(days) || Number(days) < 1) return setError('Укажите количество дней (минимум 1)');

    setLoading(true);
    try {
      await onCreate(title.trim(), categoryId, Number(targetAmount), Number(days));
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalTitle}>Создать челлендж 🏆</div>
        <form onSubmit={handleSubmit}>
          {error && <div style={{ background: '#fee2e2', color: '#ef4444', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' }}>{error}</div>}

          <div style={styles.label}>Название</div>
          <input style={styles.input} placeholder="Например: Экономим на кафе" value={title} onChange={e => setTitle(e.target.value)} maxLength={60} />

          <div style={styles.label}>Категория</div>
          <select style={styles.input} value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}>
            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>)}
          </select>

          <div style={styles.row}>
            <div style={styles.col}>
              <div style={styles.label}>Максимум ₽</div>
              <input style={styles.input} type="number" placeholder="5000" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} min="1" />
            </div>
            <div style={styles.col}>
              <div style={styles.label}>Дней</div>
              <input style={styles.input} type="number" placeholder="7" value={days} onChange={e => setDays(e.target.value)} min="1" max="365" />
            </div>
          </div>

          <div style={{ background: '#f0f9ff', padding: '12px', borderRadius: '12px', marginBottom: '16px', fontSize: '13px', color: '#0369a1', lineHeight: '1.5' }}>
            🎯 Кто потратит меньше всего в выбранной категории — победитель!
          </div>

          <button type="submit" style={{ ...styles.button, ...styles.buttonPrimary, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Создаём...' : 'Создать челлендж'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
