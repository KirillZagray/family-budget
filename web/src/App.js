import React, { useState, useEffect, useCallback } from 'react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// ====== УТИЛИТЫ ======
async function apiFetch(path, options = {}, token) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
  return data;
}

// ====== СТИЛИ ======
const S = {
  app: { maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, sans-serif' },
  header: { background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', padding: '20px 20px 24px', color: '#fff' },
  headerTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: 700 },
  headerCode: { fontSize: 13, opacity: 0.85, marginTop: 4 },
  logoutBtn: { background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 },
  tabs: { display: 'flex', background: '#fff', borderBottom: '1px solid #e2e8f0' },
  tab: { flex: 1, padding: '14px 4px', textAlign: 'center', fontSize: 13, fontWeight: 500, color: '#94a3b8', cursor: 'pointer', borderBottom: '2px solid transparent', transition: 'all 0.15s' },
  tabActive: { color: '#6366f1', borderBottomColor: '#6366f1' },
  page: { padding: 16, paddingBottom: 100 },
  card: { background: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  totalCard: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', borderRadius: 16, padding: 20, marginBottom: 12 },
  totalLabel: { fontSize: 13, opacity: 0.85, marginBottom: 4 },
  totalAmount: { fontSize: 36, fontWeight: 700 },
  sectionTitle: { fontSize: 14, fontWeight: 600, color: '#64748b', marginBottom: 10, marginTop: 4 },
  catRow: { display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' },
  catIcon: { fontSize: 24, width: 40, textAlign: 'center' },
  catName: { flex: 1, fontSize: 15, fontWeight: 500 },
  catAmount: { fontSize: 15, fontWeight: 600, color: '#1e293b' },
  txRow: { display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' },
  txIcon: { width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginRight: 12, flexShrink: 0 },
  txInfo: { flex: 1, minWidth: 0 },
  txDesc: { fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  txMeta: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: 600, color: '#ef4444', marginLeft: 8, flexShrink: 0 },
  txDel: { background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: 18, padding: '0 0 0 8px', lineHeight: 1 },
  fab: { position: 'fixed', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: '#fff', fontSize: 28, cursor: 'pointer', boxShadow: '0 4px 20px rgba(99,102,241,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' },
  sheet: { background: '#fff', borderRadius: '20px 20px 0 0', padding: 24, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' },
  sheetTitle: { fontSize: 18, fontWeight: 700, textAlign: 'center', marginBottom: 20 },
  input: { width: '100%', padding: '13px 14px', borderRadius: 12, border: '1.5px solid #e2e8f0', fontSize: 16, marginBottom: 12, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' },
  inputBig: { fontSize: 28, textAlign: 'center', fontWeight: 700, letterSpacing: 1 },
  btn: { width: '100%', padding: 14, borderRadius: 12, border: 'none', fontSize: 16, fontWeight: 600, cursor: 'pointer' },
  btnPrimary: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff' },
  btnSecondary: { background: '#f1f5f9', color: '#475569' },
  btnGap: { marginBottom: 10 },
  label: { fontSize: 13, fontWeight: 600, color: '#64748b', marginBottom: 8, display: 'block' },
  error: { background: '#fee2e2', color: '#ef4444', padding: '10px 14px', borderRadius: 10, marginBottom: 14, fontSize: 14 },
  catGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 16 },
  catCell: { padding: '12px 4px', borderRadius: 12, textAlign: 'center', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.15s' },
  catCellIcon: { fontSize: 24 },
  catCellName: { fontSize: 10, marginTop: 4, lineHeight: 1.3, color: '#475569' },
  toggleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#f8fafc', borderRadius: 12, marginBottom: 12 },
  toggleLabel: { fontSize: 15, fontWeight: 500 },
  toggleHint: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  toggle: { width: 44, height: 24, borderRadius: 12, cursor: 'pointer', transition: 'background 0.2s', position: 'relative', flexShrink: 0 },
  toggleKnob: { position: 'absolute', top: 2, width: 20, height: 20, background: '#fff', borderRadius: '50%', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'left 0.2s' },
  challengeCard: { background: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, border: '1px solid #e0f2fe' },
  challengeTitle: { fontSize: 16, fontWeight: 600, marginBottom: 8 },
  progressBar: { height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 4, transition: 'width 0.4s' },
  challengeStats: { display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#64748b' },
  emptyState: { textAlign: 'center', padding: '40px 20px', color: '#94a3b8' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  row2: { display: 'flex', gap: 10 },
  col1: { flex: 1 },
};

// ====== ПРИЛОЖЕНИЕ ======
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('fb_token'));
  const [view, setView] = useState('home');
  const [data, setData] = useState({ family: null, categories: [], transactions: [], challenges: [], stats: { byCategory: [], byMember: [], total: 0 } });
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [family, categories, transactions, challenges, stats] = await Promise.all([
        apiFetch('/family', {}, token),
        apiFetch('/categories', {}, token),
        apiFetch(`/transactions?month=${month}&year=${year}`, {}, token),
        apiFetch('/challenges', {}, token),
        apiFetch(`/stats?month=${month}&year=${year}`, {}, token),
      ]);
      setData({ family, categories, transactions, challenges, stats });
    } catch (e) {
      if (e.message.includes('недействителен') || e.message.includes('Unauthorized')) {
        localStorage.removeItem('fb_token');
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  }, [token, month, year]);

  useEffect(() => { load(); }, [load]);

  const login = async (email, password) => {
    const d = await apiFetch('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem('fb_token', d.token);
    setToken(d.token);
  };

  const register = async (email, password, name, code) => {
    const d = await apiFetch('/register', { method: 'POST', body: JSON.stringify({ email, password, name, familyCode: code || undefined }) });
    localStorage.setItem('fb_token', d.token);
    setToken(d.token);
  };

  const logout = () => { localStorage.removeItem('fb_token'); setToken(null); };

  const addTx = async (amount, category_id, description, is_blind) => {
    await apiFetch('/transactions', { method: 'POST', body: JSON.stringify({ amount, category_id, description, is_blind, date: new Date().toISOString().split('T')[0] }) }, token);
    setShowAdd(false);
    load();
  };

  const deleteTx = async (id) => {
    await apiFetch(`/transactions/${id}`, { method: 'DELETE' }, token);
    load();
  };

  const addChallenge = async (title, category_id, target_amount, days) => {
    await apiFetch('/challenges', { method: 'POST', body: JSON.stringify({ title, category_id, target_amount, days }) }, token);
    setShowChallenge(false);
    load();
  };

  if (!token) return <AuthScreen onLogin={login} onRegister={register} />;

  const { family, categories, transactions, challenges, stats } = data;

  return (
    <div style={S.app}>
      {/* Шапка */}
      <div style={S.header}>
        <div style={S.headerTop}>
          <div>
            <div style={S.headerTitle}>💰 Family Budget</div>
            {family && <div style={S.headerCode}>Код для семьи: <strong>{family.invite_code}</strong></div>}
          </div>
          <button style={S.logoutBtn} onClick={logout}>Выйти</button>
        </div>
      </div>

      {/* Табы */}
      <div style={S.tabs}>
        {[['home','Главная'], ['stats','Статистика'], ['challenges','Челленджи 🏆']].map(([v, l]) => (
          <div key={v} style={{ ...S.tab, ...(view === v ? S.tabActive : {}) }} onClick={() => setView(v)}>{l}</div>
        ))}
      </div>

      {loading ? (
        <div style={S.emptyState}><div style={S.emptyIcon}>⏳</div><p>Загрузка...</p></div>
      ) : (
        <div style={S.page}>
          {view === 'home' && <HomeView stats={stats} transactions={transactions} onDelete={deleteTx} month={month} year={year} setMonth={setMonth} setYear={setYear} />}
          {view === 'stats' && <StatsView stats={stats} month={month} year={year} setMonth={setMonth} setYear={setYear} />}
          {view === 'challenges' && <ChallengesView challenges={challenges} onCreate={() => setShowChallenge(true)} />}
        </div>
      )}

      {/* FAB кнопка добавить */}
      <button style={S.fab} onClick={() => setShowAdd(true)}>＋</button>

      {/* Модалки */}
      {showAdd && <AddModal categories={categories} onClose={() => setShowAdd(false)} onAdd={addTx} />}
      {showChallenge && <ChallengeModal categories={categories} onClose={() => setShowChallenge(false)} onCreate={addChallenge} />}
    </div>
  );
}

// ====== АВТОРИЗАЦИЯ ======
function AuthScreen({ onLogin, onRegister }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ email: '', password: '', name: '', code: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) await onLogin(form.email, form.password);
      else await onRegister(form.email, form.password, form.name, form.code);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ ...S.app, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 24, background: '#f8fafc' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ fontSize: 64, marginBottom: 12 }}>💰</div>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Family Budget</h1>
        <p style={{ color: '#64748b', fontSize: 15 }}>Управляй бюджетом всей семьёй</p>
      </div>
      <div style={S.card}>
        {error && <div style={S.error}>{error}</div>}
        <form onSubmit={submit}>
          {!isLogin && <input style={S.input} placeholder="Ваше имя" value={form.name} onChange={set('name')} required />}
          <input style={S.input} type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
          <input style={S.input} type="password" placeholder="Пароль (минимум 6 символов)" value={form.password} onChange={set('password')} required minLength={6} />
          {!isLogin && <input style={S.input} placeholder="Код семьи (если вступаешь)" value={form.code} onChange={set('code')} />}
          <button type="submit" style={{ ...S.btn, ...S.btnPrimary, ...S.btnGap, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? '...' : isLogin ? 'Войти' : 'Создать семью'}
          </button>
          <button type="button" style={{ ...S.btn, ...S.btnSecondary }} onClick={() => { setIsLogin(!isLogin); setError(''); }}>
            {isLogin ? 'Нет аккаунта? Создать' : 'Уже есть аккаунт? Войти'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ====== ГЛАВНАЯ ======
function HomeView({ stats, transactions, onDelete, month, year, setMonth, setYear }) {
  const months = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
  return (
    <>
      {/* Выбор месяца */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <select style={{ ...S.input, marginBottom: 0, flex: 1 }} value={month} onChange={e => setMonth(Number(e.target.value))}>
          {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select style={{ ...S.input, marginBottom: 0, flex: 1 }} value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Итог */}
      <div style={S.totalCard}>
        <div style={S.totalLabel}>Потрачено в {months[month - 1]} {year}</div>
        <div style={S.totalAmount}>{stats.total.toLocaleString('ru')} ₽</div>
      </div>

      {/* Топ категорий */}
      {stats.byCategory.length > 0 && (
        <div style={S.card}>
          <div style={S.sectionTitle}>По категориям</div>
          {stats.byCategory.slice(0, 5).map(c => (
            <div key={c.name} style={S.catRow}>
              <div style={S.catIcon}>{c.icon}</div>
              <div style={S.catName}>{c.name}</div>
              <div style={S.catAmount}>{c.total.toLocaleString('ru')} ₽</div>
            </div>
          ))}
        </div>
      )}

      {/* Транзакции */}
      <div style={S.card}>
        <div style={S.sectionTitle}>Последние операции</div>
        {transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: '#94a3b8' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💸</div>
            <p style={{ fontSize: 14 }}>Нет операций за этот месяц</p>
          </div>
        ) : (
          transactions.slice(0, 20).map(t => (
            <div key={t.id} style={S.txRow}>
              <div style={{ ...S.txIcon, background: (t.category_color || '#6366f1') + '22' }}>
                {t.category_icon || '📦'}
              </div>
              <div style={S.txInfo}>
                <div style={S.txDesc}>{t.description || t.category_name}</div>
                <div style={S.txMeta}>{t.user_name} · {new Date(t.date).toLocaleDateString('ru')}{t.is_blind ? ' 🤫' : ''}</div>
              </div>
              <div style={S.txAmount}>−{t.amount.toLocaleString('ru')} ₽</div>
              <button style={S.txDel} onClick={() => { if (window.confirm('Удалить?')) onDelete(t.id); }}>×</button>
            </div>
          ))
        )}
      </div>
    </>
  );
}

// ====== СТАТИСТИКА ======
function StatsView({ stats, month, year, setMonth, setYear }) {
  const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <select style={{ ...S.input, marginBottom: 0, flex: 1 }} value={month} onChange={e => setMonth(Number(e.target.value))}>
          {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select style={{ ...S.input, marginBottom: 0, flex: 1 }} value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div style={S.totalCard}>
        <div style={S.totalLabel}>Всего потрачено</div>
        <div style={S.totalAmount}>{stats.total.toLocaleString('ru')} ₽</div>
      </div>

      {stats.byCategory.length > 0 && (
        <div style={S.card}>
          <div style={S.sectionTitle}>По категориям</div>
          {stats.byCategory.map(c => (
            <div key={c.name} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 14 }}>
                <span>{c.icon} {c.name}</span>
                <strong>{c.total.toLocaleString('ru')} ₽</strong>
              </div>
              <div style={S.progressBar}>
                <div style={{ ...S.progressFill, width: stats.total > 0 ? `${(c.total / stats.total) * 100}%` : '0%', background: c.color || '#6366f1' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {stats.byMember.length > 0 && (
        <div style={S.card}>
          <div style={S.sectionTitle}>По участникам</div>
          {stats.byMember.map(m => (
            <div key={m.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 15 }}>
              <span>{m.name}</span>
              <strong>{m.total.toLocaleString('ru')} ₽</strong>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ====== ЧЕЛЛЕНДЖИ ======
function ChallengesView({ challenges, onCreate }) {
  const active = challenges.filter(c => c.status === 'active');
  const done = challenges.filter(c => c.status !== 'active');
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>Семейные челленджи 🏆</div>
        <button style={{ ...S.btn, width: 'auto', padding: '8px 16px', ...S.btnPrimary, fontSize: 14 }} onClick={onCreate}>
          + Создать
        </button>
      </div>

      {active.length === 0 ? (
        <div style={S.emptyState}>
          <div style={S.emptyIcon}>🎯</div>
          <p style={{ fontWeight: 600, marginBottom: 6 }}>Нет активных челленджей</p>
          <p style={{ fontSize: 14 }}>Создай первый и соревнуйся с семьёй!</p>
        </div>
      ) : active.map(ch => {
        const pct = ch.target_amount > 0 ? Math.min(100, (ch.spent_amount / ch.target_amount) * 100) : 0;
        const over = ch.spent_amount > ch.target_amount;
        const daysLeft = Math.max(0, Math.ceil((new Date(ch.end_date) - new Date()) / 86400000));
        return (
          <div key={ch.id} style={S.challengeCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={S.challengeTitle}>{ch.title}</div>
              <div style={{ fontSize: 12, color: '#64748b', flexShrink: 0, marginLeft: 8 }}>⏱ {daysLeft} дн.</div>
            </div>
            <div style={S.progressBar}>
              <div style={{ ...S.progressFill, width: `${pct}%`, background: over ? 'linear-gradient(90deg,#f59e0b,#ef4444)' : 'linear-gradient(90deg,#22c55e,#10b981)' }} />
            </div>
            <div style={S.challengeStats}>
              <span>Потрачено: <strong>{ch.spent_amount.toLocaleString('ru')} ₽</strong></span>
              <span>Цель: {ch.target_amount.toLocaleString('ru')} ₽</span>
            </div>
            {!over && <div style={{ marginTop: 8, fontSize: 13, color: '#16a34a', fontWeight: 600 }}>✅ Укладываешься в бюджет!</div>}
            {over && <div style={{ marginTop: 8, fontSize: 13, color: '#ef4444', fontWeight: 600 }}>⚠️ Превышен бюджет!</div>}
          </div>
        );
      })}

      {done.length > 0 && (
        <>
          <div style={{ ...S.sectionTitle, marginTop: 20 }}>Завершённые</div>
          {done.map(ch => (
            <div key={ch.id} style={{ ...S.card, opacity: 0.6, padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ fontWeight: 500 }}>{ch.title}</span>
                <span>{ch.spent_amount.toLocaleString('ru')} / {ch.target_amount.toLocaleString('ru')} ₽</span>
              </div>
            </div>
          ))}
        </>
      )}
    </>
  );
}

// ====== ДОБАВИТЬ РАСХОД ======
function AddModal({ categories, onClose, onAdd }) {
  const [amount, setAmount] = useState('');
  const [catId, setCatId] = useState(categories[0]?.id || null);
  const [desc, setDesc] = useState('');
  const [blind, setBlind] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const n = parseFloat(amount);
    if (!amount || isNaN(n) || n <= 0) return setError('Введите сумму больше 0');
    if (!catId) return setError('Выберите категорию');
    setLoading(true);
    try {
      await onAdd(n, catId, desc, blind);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.sheet} onClick={e => e.stopPropagation()}>
        <div style={S.sheetTitle}>Добавить расход</div>
        <form onSubmit={submit}>
          {error && <div style={S.error}>{error}</div>}

          {/* Сумма */}
          <input
            style={{ ...S.input, ...S.inputBig }}
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            autoFocus
          />
          <div style={{ textAlign: 'center', fontSize: 13, color: '#94a3b8', marginTop: -8, marginBottom: 16 }}>рублей</div>

          {/* Категории */}
          <div style={S.label}>Категория</div>
          <div style={S.catGrid}>
            {categories.map(c => (
              <div
                key={c.id}
                onClick={() => setCatId(c.id)}
                style={{
                  ...S.catCell,
                  background: catId === c.id ? c.color + '22' : '#f8fafc',
                  border: `2px solid ${catId === c.id ? c.color : 'transparent'}`,
                }}
              >
                <div style={S.catCellIcon}>{c.icon}</div>
                <div style={S.catCellName}>{c.name}</div>
              </div>
            ))}
          </div>

          {/* Описание */}
          <input style={S.input} placeholder="Описание (необязательно)" value={desc} onChange={e => setDesc(e.target.value)} maxLength={100} />

          {/* Слепой режим */}
          <div style={S.toggleRow}>
            <div>
              <div style={S.toggleLabel}>🤫 Слепой режим</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>Скрыто от других (для подарков)</div>
            </div>
            <div
              style={{ ...S.toggle, background: blind ? '#6366f1' : '#e2e8f0' }}
              onClick={() => setBlind(!blind)}
            >
              <div style={{ ...S.toggleKnob, left: blind ? 22 : 2 }} />
            </div>
          </div>

          <button type="submit" style={{ ...S.btn, ...S.btnPrimary, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Сохраняем...' : 'Добавить расход'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ====== СОЗДАТЬ ЧЕЛЛЕНДЖ ======
function ChallengeModal({ categories, onClose, onCreate }) {
  const [form, setForm] = useState({ title: '', catId: categories[0]?.id || null, amount: '', days: 7 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) return setError('Введите название');
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) return setError('Введите целевую сумму');
    if (!form.days || Number(form.days) < 1) return setError('Укажите количество дней');
    setLoading(true);
    try {
      await onCreate(form.title.trim(), form.catId, Number(form.amount), Number(form.days));
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.sheet} onClick={e => e.stopPropagation()}>
        <div style={S.sheetTitle}>Новый челлендж 🏆</div>
        <form onSubmit={submit}>
          {error && <div style={S.error}>{error}</div>}

          <div style={S.label}>Название</div>
          <input style={S.input} placeholder="Экономим на кафе" value={form.title} onChange={set('title')} />

          <div style={S.label}>Категория</div>
          <select style={S.input} value={form.catId} onChange={e => setForm(f => ({ ...f, catId: Number(e.target.value) }))}>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>

          <div style={S.row2}>
            <div style={S.col1}>
              <div style={S.label}>Максимум ₽</div>
              <input style={S.input} type="number" placeholder="5000" value={form.amount} onChange={set('amount')} />
            </div>
            <div style={S.col1}>
              <div style={S.label}>Дней</div>
              <input style={S.input} type="number" placeholder="7" value={form.days} onChange={set('days')} min={1} max={365} />
            </div>
          </div>

          <div style={{ background: '#f0f9ff', padding: 12, borderRadius: 12, marginBottom: 16, fontSize: 13, color: '#0369a1', lineHeight: 1.5 }}>
            🎯 Кто из семьи потратит меньше в этой категории — тот победитель!
          </div>

          <button type="submit" style={{ ...S.btn, ...S.btnPrimary, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Создаём...' : 'Создать челлендж'}
          </button>
        </form>
      </div>
    </div>
  );
}
