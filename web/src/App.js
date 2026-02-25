import React, { useState, useEffect } from 'react';

const API = 'http://localhost:3001/api';

const styles = {
  container: { maxWidth: '480px', margin: '0 auto', minHeight: '100vh', background: '#fff' },
  header: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', padding: '20px', color: '#fff', borderRadius: '0 0 24px 24px' },
  headerTitle: { fontSize: '24px', fontWeight: '700', marginBottom: '4px' },
  headerSubtitle: { fontSize: '14px', opacity: 0.9 },
  card: { background: '#fff', borderRadius: '16px', padding: '16px', margin: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' },
  input: { width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '16px', marginBottom: '12px', outline: 'none', transition: 'border-color 0.2s' },
  inputFocus: { borderColor: '#6366f1' },
  button: { width: '100%', padding: '14px', borderRadius: '12px', border: 'none', fontSize: '16px', fontWeight: '600', cursor: 'pointer', transition: 'transform 0.1s, opacity 0.2s' },
  buttonPrimary: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff' },
  buttonSecondary: { background: '#f1f5f9', color: '#475569' },
  buttonOutline: { background: 'transparent', border: '2px solid #6366f1', color: '#6366f1' },
  label: { fontSize: '13px', color: '#64748b', fontWeight: '500', marginBottom: '6px', display: 'block' },
  tab: { flex: 1, padding: '12px', textAlign: 'center', fontSize: '14px', fontWeight: '500', color: '#94a3b8', cursor: 'pointer', borderBottom: '2px solid transparent' },
  tabActive: { color: '#6366f1', borderBottomColor: '#6366f1' },
  amount: { fontSize: '32px', fontWeight: '700', color: '#1e293b' },
  amountSmall: { fontSize: '14px', color: '#64748b' },
  categoryItem: { display: 'flex', alignItems: 'center', padding: '12px', borderRadius: '12px', marginBottom: '8px', cursor: 'pointer', transition: 'background 0.2s' },
  categoryIcon: { fontSize: '24px', marginRight: '12px' },
  categoryName: { flex: 1, fontSize: '15px', fontWeight: '500' },
  categoryAmount: { fontSize: '15px', fontWeight: '600', color: '#1e293b' },
  transaction: { display: 'flex', alignItems: 'center', padding: '12px', borderBottom: '1px solid #f1f5f9' },
  transactionIcon: { width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginRight: '12px' },
  transactionInfo: { flex: 1 },
  transactionDesc: { fontSize: '15px', fontWeight: '500', marginBottom: '2px' },
  transactionDate: { fontSize: '13px', color: '#94a3b8' },
  transactionAmount: { fontSize: '16px', fontWeight: '600' },
  challenge: { background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', borderRadius: '16px', padding: '16px', margin: '16px', border: '1px solid #bae6fd' },
  challengeTitle: { fontSize: '16px', fontWeight: '600', color: '#0369a1', marginBottom: '8px' },
  challengeProgress: { height: '8px', background: '#e0f2fe', borderRadius: '4px', overflow: 'hidden', marginBottom: '8px' },
  challengeBar: { height: '100%', background: 'linear-gradient(90deg, #06b6d4, #3b82f6)', borderRadius: '4px', transition: 'width 0.3s' },
  challengeStats: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#0369a1' },
  badge: { display: 'inline-block', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', marginLeft: '8px' },
  badgeSuccess: { background: '#dcfce7', color: '#166534' },
  badgeWarning: { background: '#fef3c7', color: '#92400e' },
  switch: { position: 'relative', width: '44px', height: '24px', background: '#e2e8f0', borderRadius: '12px', cursor: 'pointer', transition: 'background 0.2s' },
  switchOn: { background: '#6366f1' },
  switchKnob: { position: 'absolute', top: '2px', left: '2px', width: '20px', height: '20px', background: '#fff', borderRadius: '50%', transition: 'transform 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' },
  switchOnKnob: { transform: 'translateX(20px)' },
  fab: { position: 'fixed', bottom: '24px', right: '24px', width: '56px', height: '56px', borderRadius: '16px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', color: '#fff', boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)', cursor: 'pointer', border: 'none' },
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 100 },
  modalContent: { background: '#fff', borderRadius: '24px 24px 0 0', padding: '24px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflow: 'auto' },
  modalTitle: { fontSize: '20px', fontWeight: '700', marginBottom: '20px', textAlign: 'center' },
  row: { display: 'flex', gap: '12px', marginBottom: '12px' },
  col: { flex: 1 },
};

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
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token, month, year]);

  const loadData = async () => {
    const headers = { Authorization: `Bearer ${token}` };
    const [familyRes, catRes, transRes, chalRes, statsRes] = await Promise.all([
      fetch(`${API}/family`, { headers }),
      fetch(`${API}/categories`, { headers }),
      fetch(`${API}/transactions?month=${month}&year=${year}`, { headers }),
      fetch(`${API}/challenges`, { headers }),
      fetch(`${API}/stats?month=${month}&year=${year}`, { headers })
    ]);
    setFamily(await familyRes.json());
    setCategories(await catRes.json());
    setTransactions(await transRes.json());
    setChallenges(await chalRes.json());
    setStats(await statsRes.json());
  };

  const handleLogin = async (email, password) => {
    const res = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem('token', data.token);
      setToken(data.token);
    } else {
      alert(data.error);
    }
  };

  const handleRegister = async (email, password, name, familyCode) => {
    const res = await fetch(`${API}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name, familyCode })
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem('token', data.token);
      setToken(data.token);
    } else {
      alert(data.error);
    }
  };

  const addTransaction = async (amount, category_id, description, is_blind) => {
    await fetch(`${API}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ amount, category_id, description, is_blind, date: new Date().toISOString().split('T')[0] })
    });
    setShowAddModal(false);
    loadData();
  };

  const createChallenge = async (title, category_id, target_amount, days) => {
    await fetch(`${API}/challenges`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, category_id, target_amount, days })
    });
    setShowChallengeModal(false);
    loadData();
  };

  if (!token) return <Auth onLogin={handleLogin} onRegister={handleRegister} />;

  return (
    <div style={styles.container}>
      <Header family={family} />
      
      <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9' }}>
        {['home', 'stats', 'challenges'].map(v => (
          <div key={v} style={{ ...styles.tab, ...(view === v ? styles.tabActive : {}) }} onClick={() => setView(v)}>
            {v === 'home' ? 'Расходы' : v === 'stats' ? 'Статистика' : 'Челленджи 🏆'}
          </div>
        ))}
      </div>

      {view === 'home' && (
        <>
          <div style={styles.card}>
            <div style={styles.amountSmall}>Потрачено в этом месяце</div>
            <div style={styles.amount}>{stats.total.toLocaleString()} ₽</div>
          </div>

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

          <div style={{ padding: '16px' }}>
            <div style={styles.label}>Последние операции</div>
            {transactions.slice(0, 10).map(t => (
              <div key={t.id} style={styles.transaction}>
                <div style={{ ...styles.transactionIcon, background: (t.category_color || '#6366f1') + '20' }}>
                  {t.category_icon}
                </div>
                <div style={styles.transactionInfo}>
                  <div style={styles.transactionDesc}>{t.description || t.category_name}</div>
                  <div style={styles.transactionDate}>{t.user_name} • {new Date(t.date).toLocaleDateString('ru')}</div>
                </div>
                <div style={{ ...styles.transactionAmount, color: '#ef4444' }}>-{t.amount.toLocaleString()} ₽</div>
              </div>
            ))}
          </div>
        </>
      )}

      {view === 'stats' && <StatsView stats={stats} categories={categories} month={month} year={year} setMonth={setMonth} setYear={setYear} />}

      {view === 'challenges' && (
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

function Auth({ onLogin, onRegister }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [familyCode, setFamilyCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      onLogin(email, password);
    } else {
      onRegister(email, password, name, familyCode || null);
    }
  };

  return (
    <div style={{ padding: '24px', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>💰</div>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>Family Budget</h1>
        <p style={{ color: '#64748b' }}>Управляй семейным бюджетом вместе</p>
      </div>

      <form onSubmit={handleSubmit} style={styles.card}>
        {!isLogin && <input style={styles.input} placeholder="Ваше имя" value={name} onChange={e => setName(e.target.value)} />}
        <input style={styles.input} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input style={styles.input} type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} />
        {!isLogin && <input style={styles.input} placeholder="Код семьи (если есть)" value={familyCode} onChange={e => setFamilyCode(e.target.value)} />}
        
        <button type="submit" style={{ ...styles.button, ...styles.buttonPrimary, marginBottom: '12px' }}>
          {isLogin ? 'Войти' : 'Создать семью'}
        </button>
        
        <button type="button" style={{ ...styles.button, ...styles.buttonSecondary }} onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? 'Нет аккаунта? Создать' : 'Есть аккаунт? Войти'}
        </button>
      </form>
    </div>
  );
}

function Header({ family }) {
  return (
    <div style={styles.header}>
      <div style={styles.headerTitle}>💰 Family Budget</div>
      {family && <div style={styles.headerSubtitle}>Семья: {family.name} • Код: {family.invite_code}</div>}
    </div>
  );
}

function StatsView({ stats, categories, month, year, setMonth, setYear }) {
  const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  
  const totalByMember = stats.byMember.reduce((sum, m) => sum + m.total, 0);

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <select style={{ ...styles.input, marginBottom: 0 }} value={month} onChange={e => setMonth(Number(e.target.value))}>
          {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select style={{ ...styles.input, marginBottom: 0 }} value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div style={styles.card}>
        <div style={styles.label}>Всего потрачено</div>
        <div style={{ ...styles.amount, marginBottom: '16px' }}>{stats.total.toLocaleString()} ₽</div>
      </div>

      <div style={styles.card}>
        <div style={styles.label}>По категориям</div>
        {stats.byCategory.map(cat => (
          <div key={cat.name} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span>{cat.icon} {cat.name}</span>
              <span style={{ fontWeight: '600' }}>{cat.total.toLocaleString()} ₽</span>
            </div>
            <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px' }}>
              <div style={{ height: '100%', width: `${(cat.total / stats.total) * 100}%`, background: cat.color, borderRadius: '3px' }} />
            </div>
          </div>
        ))}
      </div>

      <div style={styles.card}>
        <div style={styles.label}>По участникам</div>
        {stats.byMember.map(member => (
          <div key={member.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
            <span>{member.name}</span>
            <span style={{ fontWeight: '600' }}>{member.total.toLocaleString()} ₽</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChallengesView({ challenges, onCreate }) {
  const activeChallenges = challenges.filter(c => c.status === 'active');
  
  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Активные челленджи 🏆</h2>
        <button style={{ ...styles.button, width: 'auto', padding: '8px 16px', ...styles.buttonPrimary }} onClick={onCreate}>
          + Создать
        </button>
      </div>

      {activeChallenges.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎯</div>
          <p>Нет активных челленджей</p>
          <p style={{ fontSize: '14px', marginTop: '8px' }}>Создай первый челлендж для семьи!</p>
        </div>
      ) : (
        activeChallenges.map(ch => {
          const progress = Math.min(100, ((ch.spent_amount || 0) / ch.target_amount) * 100);
          const isWin = (ch.spent_amount || 0) <= ch.target_amount;
          
          return (
            <div key={ch.id} style={styles.challenge}>
              <div style={styles.challengeTitle}>{ch.title}</div>
              <div style={styles.challengeProgress}>
                <div style={{ ...styles.challengeBar, width: `${progress}%`, background: isWin ? 'linear-gradient(90deg, #22c55e, #10b981)' : 'linear-gradient(90deg, #f59e0b, #ef4444)' }} />
              </div>
              <div style={styles.challengeStats}>
                <span>Потрачено: {(ch.spent_amount || 0).toLocaleString()} ₽</span>
                <span>Цель: {ch.target_amount.toLocaleString()} ₽</span>
              </div>
              {isWin && <span style={{ ...styles.badge, ...styles.badgeSuccess, marginTop: '8px' }}>ВЫИГРЫШ! 🎉</span>}
            </div>
          );
        })
      )}

      {challenges.filter(c => c.status !== 'active').length > 0 && (
        <>
          <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '24px 0 12px' }}>Завершённые</h3>
          {challenges.filter(c => c.status !== 'active').map(ch => (
            <div key={ch.id} style={{ ...styles.card, opacity: 0.7 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '500' }}>{ch.title}</span>
                <span style={{ color: '#64748b', fontSize: '14px' }}>Завершён</span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function AddTransactionModal({ categories, onClose, onAdd }) {
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id);
  const [description, setDescription] = useState('');
  const [isBlind, setIsBlind] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (amount && categoryId) {
      onAdd(Number(amount), categoryId, description, isBlind);
    }
  };

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalTitle}>Добавить расход</div>
        <form onSubmit={handleSubmit}>
          <input style={{ ...styles.input, fontSize: '24px', textAlign: 'center' }} type="number" placeholder="0 ₽" value={amount} onChange={e => setAmount(e.target.value)} autoFocus />
          
          <div style={styles.label}>Категория</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
            {categories.map(cat => (
              <div key={cat.id} onClick={() => setCategoryId(cat.id)} style={{ 
                padding: '12px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer',
                background: categoryId === cat.id ? cat.color + '20' : '#f8fafc',
                border: categoryId === cat.id ? `2px solid ${cat.color}` : '2px solid transparent'
              }}>
                <div style={{ fontSize: '20px' }}>{cat.icon}</div>
                <div style={{ fontSize: '10px', marginTop: '4px' }}>{cat.name}</div>
              </div>
            ))}
          </div>

          <input style={styles.input} placeholder="Описание (необязательно)" value={description} onChange={e => setDescription(e.target.value)} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', padding: '12px', background: '#f8fafc', borderRadius: '12px' }}>
            <span>🤫 Слепой режим</span>
            <div style={{ ...styles.switch, ...(isBlind ? styles.switchOn : {}) }} onClick={() => setIsBlind(!isBlind)}>
              <div style={{ ...styles.switchKnob, ...(isBlind ? styles.switchOnKnob : {}) }} />
            </div>
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '16px' }}>Слепой режим скроет эту сумму от других членов семьи (для подарков и сюрпризов) 🎁</div>

          <button type="submit" style={{ ...styles.button, ...styles.buttonPrimary }}>Добавить</button>
        </form>
      </div>
    </div>
  );
}

function CreateChallengeModal({ categories, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id);
  const [targetAmount, setTargetAmount] = useState('');
  const [days, setDays] = useState(7);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title && categoryId && targetAmount && days) {
      onCreate(title, categoryId, Number(targetAmount), Number(days));
    }
  };

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalTitle}>Создать челлендж 🏆</div>
        <form onSubmit={handleSubmit}>
          <div style={styles.label}>Название</div>
          <input style={styles.input} placeholder="Например: Экономим на кафе" value={title} onChange={e => setTitle(e.target.value)} />

          <div style={styles.label}>Категория</div>
          <select style={styles.input} value={categoryId} onChange={e => setCategoryId(Number(e.target.value))}>
            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>)}
          </select>

          <div style={styles.row}>
            <div style={styles.col}>
              <div style={styles.label}>Цель (₽)</div>
              <input style={styles.input} type="number" placeholder="5000" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} />
            </div>
            <div style={styles.col}>
              <div style={styles.label}>Дней</div>
              <input style={styles.input} type="number" placeholder="7" value={days} onChange={e => setDays(e.target.value)} />
            </div>
          </div>

          <div style={{ background: '#f0f9ff', padding: '12px', borderRadius: '12px', marginBottom: '16px', fontSize: '13px', color: '#0369a1' }}>
            🎯 Челлендж — это соревнование между членами семьи. Кто потратит меньше всех в выбранной категории за указанный период — тот побеждает!
          </div>

          <button type="submit" style={{ ...styles.button, ...styles.buttonPrimary }}>Создать челлендж</button>
        </form>
      </div>
    </div>
  );
}

export default App;
