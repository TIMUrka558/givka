import React, { useState, useEffect, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import "@/App.css";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Components
const Header = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="header" data-testid="header">
      <div className="header-content">
        <Link to="/" className="logo" data-testid="logo-link">
          <img src="/logo.png" alt="EASY MONEY" className="logo-img" />
          <span className="logo-text">EASY MONEY</span>
        </Link>
        
        <nav className={`nav ${menuOpen ? 'open' : ''}`} data-testid="nav-menu">
          <Link to="/" className="nav-link" data-testid="nav-home">Главная</Link>
          <Link to="/slots" className="nav-link" data-testid="nav-slots">Слоты</Link>
          <Link to="/mines" className="nav-link" data-testid="nav-mines">Mines</Link>
          <Link to="/dice" className="nav-link" data-testid="nav-dice">Dice</Link>
          <Link to="/wheel" className="nav-link" data-testid="nav-wheel">Wheel</Link>
          {user && <Link to="/bonus" className="nav-link" data-testid="nav-bonus">Бонусы</Link>}
          {user && <Link to="/ref" className="nav-link" data-testid="nav-ref">Партнёрка</Link>}
          <a href="https://t.me/easymoneycaspro" target="_blank" rel="noopener noreferrer" className="nav-link tg-link" data-testid="nav-telegram">
            <i className="fa-brands fa-telegram"></i> Telegram
          </a>
        </nav>

        <div className="header-right">
          {user ? (
            <>
              <div className="balance-box" data-testid="balance-box">
                <span className="balance-amount">{user.balance?.toFixed(2)} ₽</span>
                <button className="btn-deposit" onClick={() => navigate('/wallet')} data-testid="deposit-btn">
                  <i className="fa-solid fa-wallet"></i>
                </button>
              </div>
              <div className="user-menu" data-testid="user-menu">
                <img src={user.img || "/logo.png"} alt="" className="user-avatar" />
                <div className="user-dropdown">
                  <span className="user-name">{user.name}</span>
                  <Link to="/wallet" className="dropdown-item">Кошелёк</Link>
                  <Link to="/ref" className="dropdown-item">Партнёрка</Link>
                  <button onClick={logout} className="dropdown-item logout" data-testid="logout-btn">Выход</button>
                </div>
              </div>
            </>
          ) : (
            <button className="btn-auth" onClick={() => navigate('/login')} data-testid="login-btn">
              <i className="fa-brands fa-telegram"></i> Войти
            </button>
          )}
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} data-testid="menu-toggle">
            <i className="fa-solid fa-bars"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

const Footer = () => (
  <footer className="footer" data-testid="footer">
    <div className="footer-content">
      <div className="footer-logo">
        <img src="/logo.png" alt="EASY MONEY" />
        <span>EASY MONEY</span>
      </div>
      <div className="footer-links">
        <a href="https://t.me/easymoneycaspro" target="_blank" rel="noopener noreferrer">
          <i className="fa-brands fa-telegram"></i> Telegram
        </a>
        <Link to="/policy"><i className="fa-solid fa-shield-halved"></i> Политика конфиденциальности</Link>
        <Link to="/terms"><i className="fa-solid fa-file-contract"></i> Пользовательское соглашение</Link>
      </div>
      <div className="footer-copy">© 2025 EASY MONEY. Все права защищены.</div>
    </div>
  </footer>
);

const GameHistory = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/history/recent?limit=10');
        if (res.data.success) setHistory(res.data.history);
      } catch (e) {}
    };
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, []);

  const gameIcons = { mines: 'fa-bomb', dice: 'fa-dice', bubbles: 'fa-circle', wheel: 'fa-dharmachakra' };
  const gameNames = { mines: 'Mines', dice: 'Dice', bubbles: 'Bubbles', wheel: 'Wheel' };

  return (
    <div className="game-history" data-testid="game-history">
      <h3><i className="fa-solid fa-clock-rotate-left"></i> История игр</h3>
      <div className="history-list">
        {history.map((h, i) => (
          <div key={i} className={`history-item ${h.status}`} data-testid={`history-item-${i}`}>
            <div className="history-game">
              <i className={`fa-solid ${gameIcons[h.game]}`}></i>
              <span>{gameNames[h.game]}</span>
            </div>
            <div className="history-user">{h.name?.split(' ')[0]}</div>
            <div className="history-bet">{h.bet?.toFixed(2)} ₽</div>
            <div className="history-coeff">x{h.coefficient}</div>
            <div className={`history-result ${h.status}`}>
              {h.status === 'win' ? `+${h.win?.toFixed(2)}` : '0.00'} ₽
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Pages
const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const games = [
    { id: 'mines', name: 'Mines', icon: 'fa-bomb', desc: 'Найди все алмазы и избегай бомб!', color: '#10b981' },
    { id: 'dice', name: 'Dice', icon: 'fa-dice', desc: 'Угадай число и выиграй!', color: '#3b82f6' },
    { id: 'bubbles', name: 'Bubbles', icon: 'fa-circle', desc: 'Поймай свой множитель!', color: '#8b5cf6' },
    { id: 'wheel', name: 'Wheel', icon: 'fa-dharmachakra', desc: 'Крути колесо фортуны!', color: '#f59e0b' },
    { id: 'crash', name: 'Crash', icon: 'fa-rocket', desc: 'Успей забрать до краша!', color: '#ef4444' },
    { id: 'x100', name: 'X100', icon: 'fa-circle-notch', desc: 'Поймай x100 множитель!', color: '#ec4899' },
    { id: 'slots', name: 'Слоты', icon: 'fa-slot-machine', desc: 'Реальные слоты от провайдеров!', color: '#06b6d4' }
  ];

  return (
    <div className="page home-page" data-testid="home-page">
      <div className="hero">
        <img src="/logo.png" alt="EASY MONEY" className="hero-logo" />
        <h1>EASY MONEY</h1>
        <p>Играй и выигрывай! Лучшие игры с честным RTP</p>
        {!user && (
          <button className="btn-hero" onClick={() => navigate('/login')} data-testid="hero-login-btn">
            <i className="fa-brands fa-telegram"></i> Начать играть
          </button>
        )}
      </div>

      <div className="games-grid" data-testid="games-grid">
        {games.map(g => (
          <div key={g.id} className="game-card" onClick={() => navigate(`/${g.id}`)} data-testid={`game-card-${g.id}`}>
            <div className="game-icon" style={{ background: g.color }}>
              <i className={`fa-solid ${g.icon}`}></i>
            </div>
            <h3>{g.name}</h3>
            <p>{g.desc}</p>
            <button className="btn-play">Играть</button>
          </div>
        ))}
      </div>

      <GameHistory />
    </div>
  );
};

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const refCode = new URLSearchParams(location.search).get('ref');

  useEffect(() => {
    // Define global callback for Telegram Widget
    window.onTelegramAuth = async (tgUser) => {
      setLoading(true);
      try {
        const res = await api.post('/auth/telegram', { 
          id: tgUser.id,
          first_name: tgUser.first_name,
          last_name: tgUser.last_name || '',
          username: tgUser.username || '',
          photo_url: tgUser.photo_url || '',
          auth_date: tgUser.auth_date,
          hash: tgUser.hash,
          ref_code: refCode 
        });
        if (res.data.success) {
          login(res.data.token, res.data.user);
          toast.success('Добро пожаловать!');
          navigate('/');
        }
      } catch (e) {
        toast.error(e.response?.data?.detail || 'Ошибка авторизации');
      }
      setLoading(false);
    };

    // Load Telegram Widget script
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.setAttribute('data-telegram-login', 'Irjeukdnr_bot');
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-radius', '10');
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.setAttribute('data-request-access', 'write');
    script.async = true;

    const container = document.getElementById('telegram-login-container');
    if (container) {
      container.innerHTML = '';
      container.appendChild(script);
    }

    return () => {
      delete window.onTelegramAuth;
    };
  }, [refCode, login, navigate]);

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const username = `player_${Math.random().toString(36).substr(2, 6)}`;
      const res = await api.post(`/auth/demo?username=${username}${refCode ? `&ref_code=${refCode}` : ''}`);
      if (res.data.success) {
        login(res.data.token, res.data.user);
        toast.success('Добро пожаловать!');
        navigate('/');
      }
    } catch (e) {
      toast.error('Ошибка входа');
    }
    setLoading(false);
  };

  return (
    <div className="page login-page" data-testid="login-page">
      <div className="login-card">
        <img src="/logo.png" alt="EASY MONEY" className="login-logo" />
        <h2>Вход в EASY MONEY</h2>
        <p>Авторизуйтесь через Telegram для начала игры</p>
        
        <div id="telegram-login-container" className="telegram-widget" data-testid="telegram-widget">
          {/* Telegram Widget will be inserted here */}
        </div>

        <div className="login-divider"><span>или</span></div>

        <button className="btn-demo" onClick={handleDemoLogin} disabled={loading} data-testid="demo-login-btn">
          {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-play"></i>}
          Демо режим (с балансом 1000₽)
        </button>

        <p className="login-note">
          <i className="fa-solid fa-shield"></i> Безопасная авторизация через Telegram
        </p>
      </div>
    </div>
  );
};

const MinesGame = () => {
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const [bet, setBet] = useState(10);
  const [bombs, setBombs] = useState(5);
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cells, setCells] = useState(Array(25).fill({ status: 'hidden', type: null }));

  useEffect(() => {
    if (user) checkActiveGame();
  }, [user]);

  const checkActiveGame = async () => {
    try {
      const res = await api.get('/games/mines/current');
      if (res.data.success && res.data.active) {
        setGame(res.data);
        const newCells = Array(25).fill({ status: 'hidden', type: null });
        res.data.clicked?.forEach(c => {
          newCells[c - 1] = { status: 'opened', type: 'safe' };
        });
        setCells(newCells);
      }
    } catch (e) {}
  };

  const startGame = async () => {
    if (!user) return navigate('/login');
    if (user.balance < bet) return toast.error('Недостаточно средств');
    
    setLoading(true);
    try {
      const res = await api.post('/games/mines/play', { bet, bombs });
      if (res.data.success) {
        setGame({ active: true, bet, bombs, win: 0, clicked: [] });
        setCells(Array(25).fill({ status: 'hidden', type: null }));
        updateBalance(res.data.balance);
        toast.success('Игра началась!');
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  const pressCell = async (index) => {
    if (!game?.active || cells[index].status !== 'hidden') return;
    
    setLoading(true);
    try {
      const res = await api.post('/games/mines/press', { cell: index + 1 });
      if (res.data.success) {
        const newCells = [...cells];
        
        if (res.data.status === 'lose') {
          newCells[index] = { status: 'opened', type: 'bomb' };
          res.data.mines?.forEach(m => {
            if (m !== index + 1) newCells[m - 1] = { status: 'revealed', type: 'bomb' };
          });
          res.data.win_positions?.forEach(p => {
            newCells[p - 1] = { status: 'revealed', type: 'safe' };
          });
          setGame(null);
          toast.error('Бум! Вы проиграли');
        } else if (res.data.status === 'finish') {
          newCells[index] = { status: 'opened', type: 'safe' };
          res.data.mines?.forEach(m => {
            newCells[m - 1] = { status: 'revealed', type: 'bomb' };
          });
          setGame(null);
          updateBalance(res.data.balance);
          toast.success(`Победа! +${res.data.win?.toFixed(2)}₽`);
        } else {
          newCells[index] = { status: 'opened', type: 'safe' };
          setGame(prev => ({ ...prev, win: res.data.win, clicked: res.data.clicked }));
        }
        setCells(newCells);
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  const takeWin = async () => {
    if (!game?.active || game.win <= 0) return;
    
    setLoading(true);
    try {
      const res = await api.post('/games/mines/take');
      if (res.data.success) {
        const newCells = [...cells];
        res.data.mines?.forEach(m => {
          newCells[m - 1] = { status: 'revealed', type: 'bomb' };
        });
        res.data.win_positions?.forEach(p => {
          if (newCells[p - 1].status === 'hidden') newCells[p - 1] = { status: 'revealed', type: 'safe' };
        });
        setCells(newCells);
        setGame(null);
        updateBalance(res.data.balance);
        toast.success(`Вы забрали ${res.data.win?.toFixed(2)}₽!`);
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  return (
    <div className="page game-page mines-page" data-testid="mines-page">
      <div className="game-container">
        <div className="game-board mines-board" data-testid="mines-board">
          {cells.map((cell, i) => (
            <button
              key={i}
              className={`mines-cell ${cell.status} ${cell.type || ''}`}
              onClick={() => pressCell(i)}
              disabled={!game?.active || cell.status !== 'hidden' || loading}
              data-testid={`mines-cell-${i}`}
            >
              {cell.status !== 'hidden' && (
                cell.type === 'bomb' ? <i className="fa-solid fa-bomb"></i> : <i className="fa-solid fa-gem"></i>
              )}
            </button>
          ))}
        </div>

        <div className="game-controls" data-testid="mines-controls">
          <h2><i className="fa-solid fa-bomb"></i> Mines</h2>
          
          {!game?.active ? (
            <>
              <div className="control-group">
                <label>Ставка</label>
                <div className="bet-input">
                  <button onClick={() => setBet(Math.max(1, bet / 2))}>½</button>
                  <input type="number" value={bet} onChange={e => setBet(Math.max(1, +e.target.value))} data-testid="mines-bet-input" />
                  <button onClick={() => setBet(Math.min(user?.balance || 1000, bet * 2))}>×2</button>
                </div>
              </div>

              <div className="control-group">
                <label>Бомб: {bombs}</label>
                <input type="range" min="2" max="24" value={bombs} onChange={e => setBombs(+e.target.value)} data-testid="mines-bombs-slider" />
              </div>

              <button className="btn-start" onClick={startGame} disabled={loading} data-testid="mines-start-btn">
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Начать игру'}
              </button>
            </>
          ) : (
            <>
              <div className="game-info">
                <div className="info-item">
                  <span>Ставка</span>
                  <strong>{game.bet?.toFixed(2)} ₽</strong>
                </div>
                <div className="info-item">
                  <span>Бомб</span>
                  <strong>{game.bombs}</strong>
                </div>
                <div className="info-item highlight">
                  <span>Выигрыш</span>
                  <strong>{game.win?.toFixed(2)} ₽</strong>
                </div>
              </div>

              <button className="btn-take" onClick={takeWin} disabled={loading || game.win <= 0} data-testid="mines-take-btn">
                {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : `Забрать ${game.win?.toFixed(2)} ₽`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const DiceGame = () => {
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const [bet, setBet] = useState(10);
  const [chance, setChance] = useState(50);
  const [direction, setDirection] = useState('down');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const coefficient = (100 / chance).toFixed(2);
  const threshold = direction === 'down' ? Math.floor((chance / 100) * 100) : Math.floor(100 - (chance / 100) * 100);

  const play = async () => {
    if (!user) return navigate('/login');
    if (user.balance < bet) return toast.error('Недостаточно средств');
    
    setLoading(true);
    setResult(null);
    
    try {
      const res = await api.post('/games/dice/play', { bet, chance, direction });
      if (res.data.success) {
        setResult(res.data);
        updateBalance(res.data.balance);
        if (res.data.status === 'win') {
          toast.success(`🎲 Победа! +${res.data.win?.toFixed(2)}₽`);
        } else {
          toast.error('🎲 Не повезло!');
        }
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  return (
    <div className="page game-page dice-page" data-testid="dice-page">
      <div className="game-container">
        <div className="game-board dice-board" data-testid="dice-board">
          <div className="dice-display">
            <div className="dice-bar">
              <div className={`dice-zone ${direction === 'down' ? 'active' : ''}`} style={{ width: `${chance}%` }}>
                {direction === 'down' && <span>WIN</span>}
              </div>
              <div className={`dice-zone ${direction === 'up' ? 'active' : ''}`} style={{ width: `${100 - chance}%` }}>
                {direction === 'up' && <span>WIN</span>}
              </div>
              {result && (
                <div className={`dice-marker ${result.status}`} style={{ left: `${result.result}%` }}>
                  {result.result}
                </div>
              )}
            </div>
            <div className="dice-labels">
              <span>1</span>
              <span>{threshold}</span>
              <span>100</span>
            </div>
          </div>
          
          {result && (
            <div className={`dice-result ${result.status}`} data-testid="dice-result">
              <div className="result-number">{result.result}</div>
              <div className="result-text">{result.status === 'win' ? `+${result.win?.toFixed(2)} ₽` : 'Проигрыш'}</div>
            </div>
          )}
        </div>

        <div className="game-controls" data-testid="dice-controls">
          <h2><i className="fa-solid fa-dice"></i> Dice</h2>
          
          <div className="control-group">
            <label>Ставка</label>
            <div className="bet-input">
              <button onClick={() => setBet(Math.max(1, bet / 2))}>½</button>
              <input type="number" value={bet} onChange={e => setBet(Math.max(1, +e.target.value))} data-testid="dice-bet-input" />
              <button onClick={() => setBet(Math.min(user?.balance || 1000, bet * 2))}>×2</button>
            </div>
          </div>

          <div className="control-group">
            <label>Шанс: {chance}% (x{coefficient})</label>
            <input type="range" min="1" max="95" value={chance} onChange={e => setChance(+e.target.value)} data-testid="dice-chance-slider" />
          </div>

          <div className="control-group direction-btns">
            <button className={direction === 'down' ? 'active' : ''} onClick={() => setDirection('down')} data-testid="dice-down-btn">
              <i className="fa-solid fa-arrow-down"></i> Меньше {threshold}
            </button>
            <button className={direction === 'up' ? 'active' : ''} onClick={() => setDirection('up')} data-testid="dice-up-btn">
              <i className="fa-solid fa-arrow-up"></i> Больше {100 - threshold}
            </button>
          </div>

          <button className="btn-start" onClick={play} disabled={loading} data-testid="dice-play-btn">
            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Крутить'}
          </button>
        </div>
      </div>
    </div>
  );
};

const BubblesGame = () => {
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const [bet, setBet] = useState(10);
  const [target, setTarget] = useState(2);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [currentMult, setCurrentMult] = useState(1.0);
  const [animating, setAnimating] = useState(false);
  const [bubbleSize, setBubbleSize] = useState(50);

  const play = async () => {
    if (!user) return navigate('/login');
    if (user.balance < bet) return toast.error('Недостаточно средств');
    
    setLoading(true);
    setAnimating(true);
    setResult(null);
    setCurrentMult(1.0);
    setBubbleSize(50);
    
    try {
      const res = await api.post('/games/bubbles/play', { bet, target });
      
      if (res.data.success) {
        const finalMult = res.data.result;
        let mult = 1.0;
        
        const animate = () => {
          mult += 0.03 * (1 + mult * 0.02);
          const newMult = parseFloat(Math.min(mult, finalMult).toFixed(2));
          setCurrentMult(newMult);
          setBubbleSize(50 + newMult * 25);
          
          if (mult >= finalMult) {
            setAnimating(false);
            setResult(res.data);
            updateBalance(res.data.balance);
            
            if (res.data.status === 'win') {
              toast.success(`🎉 Лопнул на x${target}! +${res.data.win?.toFixed(2)}₽`);
            } else {
              toast.error(`💥 Пузырь лопнул на x${newMult}!`);
            }
            setLoading(false);
          } else {
            setTimeout(animate, 40);
          }
        };
        animate();
      }
    } catch (e) {
      setAnimating(false);
      toast.error(e.response?.data?.detail || 'Ошибка');
      setLoading(false);
    }
  };

  return (
    <div className="page game-page bubbles-page" data-testid="bubbles-page">
      <div className="game-container">
        <div className="game-board bubbles-board" data-testid="bubbles-board">
          <div className="bubbles-display">
            {/* Animated bubble */}
            <div 
              className={`bubble ${animating ? 'inflating' : ''} ${result?.status === 'lose' ? 'popped' : ''}`}
              style={{ 
                width: `${bubbleSize}%`,
                height: `${bubbleSize}%`,
                background: result?.status === 'lose' 
                  ? 'radial-gradient(circle at 30% 30%, #ef4444, #991b1b)'
                  : result?.status === 'win'
                  ? 'radial-gradient(circle at 30% 30%, #10b981, #047857)'
                  : 'radial-gradient(circle at 30% 30%, #60a5fa, #2563eb, #1d4ed8)',
                boxShadow: `0 0 ${bubbleSize/2}px rgba(96, 165, 250, 0.4), inset 0 0 30px rgba(255,255,255,0.2)`
              }}
            >
              <div className="bubble-reflection"></div>
              <div className="bubble-mult">x{currentMult.toFixed(2)}</div>
            </div>
            
            {/* Target line */}
            <div className="target-line" style={{ bottom: `${Math.min(target * 10, 90)}%` }}>
              <span>Цель: x{target}</span>
            </div>
          </div>
        </div>
        
        <div className="game-controls" data-testid="bubbles-controls">
          <h2><i className="fa-solid fa-circle"></i> Bubbles</h2>
          
          <div className="control-group">
            <label>Цель: x{target.toFixed(2)}</label>
            <input 
              type="range" 
              min="1.1" 
              max="100" 
              step="0.1" 
              value={target} 
              onChange={e => setTarget(+e.target.value)} 
              disabled={loading}
            />
          </div>
          
          <div className="quick-targets">
            {[1.5, 2, 3, 5, 10].map(t => (
              <button 
                key={t} 
                onClick={() => setTarget(t)} 
                className={target === t ? 'active' : ''} 
                disabled={loading}
              >
                x{t}
              </button>
            ))}
          </div>
          
          <div className="control-group">
            <label>Ставка</label>
            <div className="bet-input">
              <button onClick={() => setBet(Math.max(1, bet / 2))} disabled={loading}>½</button>
              <input type="number" value={bet} onChange={e => setBet(Math.max(1, +e.target.value))} disabled={loading} data-testid="bubbles-bet-input" />
              <button onClick={() => setBet(Math.min(user?.balance || 1000, bet * 2))} disabled={loading}>×2</button>
            </div>
          </div>
          
          <div className="potential-win">
            Потенциальный выигрыш: <strong>{(bet * target).toFixed(2)} ₽</strong>
          </div>
          
          <button className="btn-start" onClick={play} disabled={loading} data-testid="bubbles-play-btn">
            {loading ? (
              animating ? <><i className="fa-solid fa-circle fa-beat-fade"></i> Надувается...</> : <i className="fa-solid fa-spinner fa-spin"></i>
            ) : 'Надуть пузырь'}
          </button>
        </div>
      </div>
    </div>
  );
};

const WheelGame = () => {
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const [bet, setBet] = useState(10);
  const [level, setLevel] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const wheelRef = React.useRef(null);

  const coefficients = {
    1: [
      { color: 'lose', coef: 0, label: 'x0', fill: '#273451' },
      { color: 'blue', coef: 1.2, label: 'x1.2', fill: '#5480f2' },
      { color: 'red', coef: 1.5, label: 'x1.5', fill: '#f34102' }
    ],
    2: [
      { color: 'lose', coef: 0, label: 'x0', fill: '#273451' },
      { color: 'blue', coef: 1.2, label: 'x1.2', fill: '#5480f2' },
      { color: 'red', coef: 1.5, label: 'x1.5', fill: '#f34102' },
      { color: 'green', coef: 3.0, label: 'x3', fill: '#91dc00' },
      { color: 'pink', coef: 5.0, label: 'x5', fill: '#ed44cc' }
    ],
    3: [
      { color: 'lose', coef: 0, label: 'x0', fill: '#24304a' },
      { color: 'pink', coef: 49.5, label: 'x49.5', fill: '#5983b4' }
    ]
  };

  // Wheel segments for each level
  const wheelSegments = {
    1: ['lose', 'lose', 'blue', 'lose', 'blue', 'red', 'blue', 'lose', 'blue', 'blue', 'lose', 'blue', 'red', 'blue', 'blue', 'lose', 'blue', 'red', 'blue', 'blue', 'lose', 'blue', 'red', 'blue', 'blue', 'lose', 'blue', 'red', 'blue', 'blue', 'lose', 'blue', 'blue', 'lose', 'blue', 'blue', 'lose', 'blue', 'blue', 'lose', 'blue', 'blue', 'red', 'blue', 'blue', 'lose', 'blue', 'blue', 'lose', 'blue', 'blue', 'lose'],
    2: ['lose', 'lose', 'lose', 'blue', 'lose', 'blue', 'red', 'lose', 'blue', 'lose', 'blue', 'lose', 'pink', 'lose', 'blue', 'lose', 'green', 'blue', 'lose', 'blue', 'red', 'lose', 'blue', 'lose', 'blue', 'green', 'lose', 'blue', 'lose', 'blue', 'red', 'lose', 'blue', 'lose', 'pink', 'lose', 'blue', 'lose', 'blue', 'green', 'lose', 'blue', 'red', 'lose', 'blue', 'lose', 'blue', 'lose', 'green', 'lose', 'red', 'lose'],
    3: ['lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'pink', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'lose', 'pink']
  };

  const getColorFill = (color) => {
    const map = {
      lose: '#273451',
      blue: '#5480f2',
      red: '#f34102',
      green: '#91dc00',
      pink: '#ed44cc'
    };
    return map[color] || '#273451';
  };

  const play = async () => {
    if (!user) return navigate('/login');
    if (user.balance < bet) return toast.error('Недостаточно средств');
    
    setLoading(true);
    setSpinning(true);
    setResult(null);
    
    try {
      const res = await api.post('/games/wheel/play', { bet, level });
      
      if (res.data.success) {
        // Calculate rotation based on result
        const segments = wheelSegments[level];
        const segmentAngle = 360 / segments.length;
        
        // Find index of result color
        let targetIndex = segments.findIndex(s => s === res.data.color);
        if (targetIndex === -1) targetIndex = 0;
        
        // Calculate final rotation (5 full spins + target segment)
        const baseRotation = rotation + (360 * 5);
        const targetRotation = baseRotation + (segments.length - targetIndex) * segmentAngle + segmentAngle / 2;
        
        setRotation(targetRotation);
        
        // Wait for animation
        setTimeout(() => {
          setSpinning(false);
          setResult(res.data);
          updateBalance(res.data.balance);
          
          if (res.data.win > 0) {
            toast.success(`Победа! +${res.data.win.toFixed(2)}₽ (x${res.data.coef})`);
          } else {
            toast.error('Не повезло! Попробуйте ещё');
          }
          setLoading(false);
        }, 4500);
      }
    } catch (e) {
      setSpinning(false);
      toast.error(e.response?.data?.detail || 'Ошибка');
      setLoading(false);
    }
  };

  const segments = wheelSegments[level];
  const segmentAngle = 360 / segments.length;

  return (
    <div className="page game-page wheel-page" data-testid="wheel-page">
      <div className="game-container">
        <div className="game-board wheel-board" data-testid="wheel-board">
          <div className="wheel-container">
            <div className="wheel-circle">
              {/* SVG Wheel */}
              <svg 
                ref={wheelRef}
                viewBox="0 0 200 200" 
                className="wheel-svg"
                style={{ 
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning ? 'transform 4.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none'
                }}
              >
                {segments.map((color, i) => {
                  const startAngle = i * segmentAngle;
                  const endAngle = (i + 1) * segmentAngle;
                  const startRad = (startAngle - 90) * Math.PI / 180;
                  const endRad = (endAngle - 90) * Math.PI / 180;
                  const x1 = 100 + 95 * Math.cos(startRad);
                  const y1 = 100 + 95 * Math.sin(startRad);
                  const x2 = 100 + 95 * Math.cos(endRad);
                  const y2 = 100 + 95 * Math.sin(endRad);
                  const largeArc = segmentAngle > 180 ? 1 : 0;
                  
                  return (
                    <path
                      key={i}
                      d={`M 100 100 L ${x1} ${y1} A 95 95 0 ${largeArc} 1 ${x2} ${y2} Z`}
                      fill={getColorFill(color)}
                      stroke="#1a1a2e"
                      strokeWidth="0.5"
                    />
                  );
                })}
                <circle cx="100" cy="100" r="30" fill="#1a1a2e" stroke="#fbbf24" strokeWidth="3"/>
              </svg>
              
              {/* Pointer at top */}
              <div className="wheel-pointer"></div>
              
              {/* Center display */}
              <div className="wheel-center">
                {result ? (
                  <div className={`wheel-result ${result.win > 0 ? 'win' : 'lose'}`}>
                    <div className="wheel-result-win">{result.win?.toFixed(2)} ₽</div>
                    <div className="wheel-result-coef">x{result.coef}</div>
                  </div>
                ) : (
                  <div className="wheel-logo">
                    <span style={{fontSize: '1.5rem', fontWeight: 900, color: '#fbbf24'}}>SPIN</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="game-controls" data-testid="wheel-controls">
          <h2><i className="fa-solid fa-dharmachakra"></i> Wheel</h2>
          
          <div className="control-group">
            <label>Уровень сложности</label>
            <div className="level-buttons">
              <button 
                className={`level-btn ${level === 1 ? 'active' : ''}`}
                onClick={() => !loading && setLevel(1)}
                disabled={loading}
                data-testid="wheel-level-1"
              >
                <span>Легкий</span>
                <small>x1.2 - x1.5</small>
              </button>
              <button 
                className={`level-btn ${level === 2 ? 'active' : ''}`}
                onClick={() => !loading && setLevel(2)}
                disabled={loading}
                data-testid="wheel-level-2"
              >
                <span>Средний</span>
                <small>x1.2 - x5</small>
              </button>
              <button 
                className={`level-btn ${level === 3 ? 'active' : ''}`}
                onClick={() => !loading && setLevel(3)}
                disabled={loading}
                data-testid="wheel-level-3"
              >
                <span>Сложный</span>
                <small>x49.5</small>
              </button>
            </div>
          </div>
          
          <div className="control-group">
            <label>Ставка</label>
            <div className="bet-input">
              <button onClick={() => setBet(Math.max(1, bet / 2))} disabled={loading}>½</button>
              <input type="number" value={bet} onChange={e => setBet(Math.max(1, +e.target.value))} disabled={loading} data-testid="wheel-bet-input" />
              <button onClick={() => setBet(Math.min(user?.balance || 1000, bet * 2))} disabled={loading}>×2</button>
            </div>
          </div>

          <div className="wheel-info">
            <div className="wheel-info-title">Множители:</div>
            <div className="wheel-info-list">
              {coefficients[level].filter(c => c.coef > 0).map((c, i) => (
                <span key={i} className="wheel-coef-badge" style={{ backgroundColor: c.fill }}>{c.label}</span>
              ))}
            </div>
          </div>

          <button className="btn-start wheel-spin-btn" onClick={play} disabled={loading} data-testid="wheel-play-btn">
            {loading ? (
              spinning ? <><i className="fa-solid fa-dharmachakra fa-spin"></i> Крутится...</> : <i className="fa-solid fa-spinner fa-spin"></i>
            ) : <><i className="fa-solid fa-play"></i> Крутить колесо</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// Slots Page
const SlotsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeGame, setActiveGame] = useState(null);

  useEffect(() => {
    fetchSlots();
    fetchProviders();
  }, [search, selectedProvider]);

  const fetchSlots = async () => {
    try {
      const res = await api.get(`/slots?search=${search}&provider=${selectedProvider}`);
      if (res.data.success) setSlots(res.data.slots);
    } catch (e) {}
    setLoading(false);
  };

  const fetchProviders = async () => {
    try {
      const res = await api.get('/slots/providers');
      if (res.data.success) setProviders(res.data.providers);
    } catch (e) {}
  };

  const openSlot = async (slotId, slotName, slotImage) => {
    if (!user) return navigate('/login');
    
    try {
      const res = await api.get(`/slots/game/${slotId}`);
      if (res.data.success && res.data.url) {
        // Open game in iframe modal - URL goes directly to provider
        setActiveGame({ 
          url: res.data.url, 
          name: res.data.name || slotName,
          image: res.data.image || slotImage,
          slotId: slotId
        });
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка загрузки игры');
    }
  };

  const openInNewWindow = () => {
    if (activeGame?.url) {
      window.open(activeGame.url, '_blank', 'width=1200,height=800');
    }
  };

  const closeGame = () => {
    setActiveGame(null);
  };

  // Game iframe modal - opens provider's game directly
  if (activeGame) {
    return (
      <div className="slot-game-modal" data-testid="slot-game-modal">
        <div className="slot-game-header">
          <h3>{activeGame.name}</h3>
          <div className="slot-game-actions">
            <button className="btn-new-window" onClick={openInNewWindow} title="Открыть в новом окне">
              <i className="fa-solid fa-up-right-from-square"></i>
            </button>
            <button className="btn-close-game" onClick={closeGame}>
              <i className="fa-solid fa-xmark"></i> Закрыть
            </button>
          </div>
        </div>
        <iframe 
          src={activeGame.url}
          className="slot-game-iframe"
          title={activeGame.name}
          allow="fullscreen; autoplay"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation"
        />
      </div>
    );
  }

  return (
    <div className="page slots-page" data-testid="slots-page">
      <div className="slots-header">
        <h2><i className="fa-solid fa-dice"></i> Слоты</h2>
        <div className="slots-filters">
          <div className="search-box">
            <i className="fa-solid fa-search"></i>
            <input 
              type="text" 
              placeholder="Поиск игр..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              data-testid="slots-search"
            />
          </div>
          <select 
            value={selectedProvider} 
            onChange={e => setSelectedProvider(e.target.value)}
            data-testid="slots-provider-filter"
          >
            <option value="">Все провайдеры</option>
            {providers.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="slots-grid" data-testid="slots-grid">
        {loading ? (
          <div className="loading"><i className="fa-solid fa-spinner fa-spin"></i> Загрузка...</div>
        ) : slots.length === 0 ? (
          <div className="no-slots">Слоты не найдены</div>
        ) : (
          slots.map(slot => (
            <div key={slot.id} className="slot-card" onClick={() => openSlot(slot.id, slot.name, slot.image)} data-testid={`slot-${slot.id}`}>
              <div className="slot-image-container">
                <img 
                  src={slot.image || '/logo.png'} 
                  alt={slot.name} 
                  className="slot-image" 
                  loading="lazy"
                  onError={(e) => { 
                    e.target.onerror = null;
                    e.target.src = '/logo.png'; 
                    e.target.style.objectFit = 'contain'; 
                    e.target.style.padding = '20px';
                  }}
                />
                <div className="slot-overlay">
                  <button className="btn-play-slot">
                    <i className="fa-solid fa-play"></i>
                  </button>
                </div>
              </div>
              <div className="slot-info">
                <h4>{slot.name}</h4>
                <span className="slot-provider">{slot.provider}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const Wallet = () => {
  const { user, updateBalance } = useAuth();
  const [tab, setTab] = useState('deposit');
  const [amount, setAmount] = useState(100);
  const [wallet, setWallet] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState({ payments: [], withdraws: [] });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const [payments, withdraws] = await Promise.all([
        api.get('/payment/history'),
        api.get('/withdraw/history')
      ]);
      setHistory({
        payments: payments.data.payments || [],
        withdraws: withdraws.data.withdraws || []
      });
    } catch (e) {}
  };

  const createPayment = async () => {
    setLoading(true);
    try {
      const res = await api.post('/payment/create', { amount, system: 'freekassa' });
      if (res.data.success) {
        toast.info('Платёжная система в режиме тестирования');
        // Mock complete payment
        await api.post(`/payment/mock/complete/${res.data.payment_id}`);
        const me = await api.get('/auth/me');
        if (me.data.success) updateBalance(me.data.user.balance);
        toast.success(`Баланс пополнен на ${amount}₽`);
        fetchHistory();
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  const createWithdraw = async () => {
    if (!wallet) return toast.error('Введите кошелёк');
    setLoading(true);
    try {
      const res = await api.post('/withdraw/create', { amount, wallet, system: 'qiwi' });
      if (res.data.success) {
        const me = await api.get('/auth/me');
        if (me.data.success) updateBalance(me.data.user.balance);
        toast.success('Заявка на вывод создана');
        fetchHistory();
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  return (
    <div className="page wallet-page" data-testid="wallet-page">
      <div className="wallet-card">
        <h2><i className="fa-solid fa-wallet"></i> Кошелёк</h2>
        <div className="wallet-balance">
          <span>Баланс</span>
          <strong>{user?.balance?.toFixed(2)} ₽</strong>
        </div>

        <div className="wallet-tabs">
          <button className={tab === 'deposit' ? 'active' : ''} onClick={() => setTab('deposit')} data-testid="wallet-deposit-tab">Пополнить</button>
          <button className={tab === 'withdraw' ? 'active' : ''} onClick={() => setTab('withdraw')} data-testid="wallet-withdraw-tab">Вывести</button>
        </div>

        {tab === 'deposit' ? (
          <div className="wallet-form" data-testid="deposit-form">
            <div className="form-group">
              <label>Сумма (мин. 50₽)</label>
              <input type="number" value={amount} onChange={e => setAmount(+e.target.value)} min="50" data-testid="deposit-amount" />
            </div>
            <div className="quick-amounts">
              {[100, 500, 1000, 5000].map(a => (
                <button key={a} onClick={() => setAmount(a)}>{a}₽</button>
              ))}
            </div>
            <button className="btn-submit" onClick={createPayment} disabled={loading || amount < 50} data-testid="deposit-submit">
              {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Пополнить'}
            </button>
            <p className="wallet-note"><i className="fa-solid fa-info-circle"></i> Платежи в тестовом режиме</p>
          </div>
        ) : (
          <div className="wallet-form" data-testid="withdraw-form">
            <div className="form-group">
              <label>Сумма (мин. 100₽)</label>
              <input type="number" value={amount} onChange={e => setAmount(+e.target.value)} min="100" data-testid="withdraw-amount" />
            </div>
            <div className="form-group">
              <label>Кошелёк</label>
              <input type="text" value={wallet} onChange={e => setWallet(e.target.value)} placeholder="Номер карты/кошелька" data-testid="withdraw-wallet" />
            </div>
            {user?.wager > 0 && (
              <p className="wallet-warning"><i className="fa-solid fa-exclamation-triangle"></i> Отыграйте вейджер: {user.wager?.toFixed(2)}₽</p>
            )}
            <button className="btn-submit" onClick={createWithdraw} disabled={loading || amount < 100 || user?.wager > 0} data-testid="withdraw-submit">
              {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Вывести'}
            </button>
          </div>
        )}

        <div className="wallet-history">
          <h3>История</h3>
          {(tab === 'deposit' ? history.payments : history.withdraws).map((item, i) => (
            <div key={i} className={`history-item ${item.status}`}>
              <span>{item.amount?.toFixed(2)}₽</span>
              <span className="status">{item.status === 'completed' ? 'Выполнен' : item.status === 'pending' ? 'Ожидание' : 'Отклонён'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Bonus = () => {
  const { user, updateBalance } = useAuth();
  const [raceback, setRaceback] = useState(0);
  const [promoCode, setPromoCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRaceback();
  }, []);

  const fetchRaceback = async () => {
    try {
      const res = await api.get('/bonus/raceback');
      if (res.data.success) setRaceback(res.data.raceback);
    } catch (e) {}
  };

  const claimRaceback = async () => {
    setLoading(true);
    try {
      const res = await api.post('/bonus/raceback/claim');
      if (res.data.success) {
        updateBalance(res.data.balance);
        setRaceback(0);
        toast.success(`Получено ${res.data.claimed?.toFixed(2)}₽`);
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  const activatePromo = async () => {
    if (!promoCode) return;
    setLoading(true);
    try {
      const res = await api.post(`/promo/activate?code=${promoCode}`);
      if (res.data.success) {
        updateBalance(res.data.balance);
        toast.success(`Промокод активирован! +${res.data.reward?.toFixed(2)}₽`);
        setPromoCode('');
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Промокод недействителен');
    }
    setLoading(false);
  };

  return (
    <div className="page bonus-page" data-testid="bonus-page">
      <h2><i className="fa-solid fa-gift"></i> Бонусы</h2>

      <div className="bonus-cards">
        <div className="bonus-card raceback" data-testid="raceback-card">
          <div className="bonus-icon"><i className="fa-solid fa-rotate-left"></i></div>
          <h3>Кешбэк 10%</h3>
          <p>Получите 10% от проигранных ставок при нулевом балансе</p>
          <div className="bonus-amount">{raceback?.toFixed(2)} ₽</div>
          <button onClick={claimRaceback} disabled={loading || raceback < 1 || user?.balance > 0} data-testid="claim-raceback-btn">
            {user?.balance > 0 ? 'Доступно при нулевом балансе' : 'Забрать'}
          </button>
        </div>

        <div className="bonus-card promo" data-testid="promo-card">
          <div className="bonus-icon"><i className="fa-solid fa-ticket"></i></div>
          <h3>Промокод</h3>
          <p>Введите промокод для получения бонуса</p>
          <input type="text" value={promoCode} onChange={e => setPromoCode(e.target.value)} placeholder="Введите промокод" data-testid="promo-input" />
          <button onClick={activatePromo} disabled={loading || !promoCode} data-testid="activate-promo-btn">
            Активировать
          </button>
        </div>

        <div className="bonus-card telegram" data-testid="telegram-card">
          <div className="bonus-icon"><i className="fa-brands fa-telegram"></i></div>
          <h3>Telegram канал</h3>
          <p>Подпишитесь на наш канал для получения эксклюзивных промокодов</p>
          <a href="https://t.me/easymoneycaspro" target="_blank" rel="noopener noreferrer" className="btn-telegram">
            Подписаться
          </a>
        </div>
      </div>
    </div>
  );
};

const Referral = () => {
  const { user, updateBalance } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/ref/stats');
      if (res.data.success) setStats(res.data);
    } catch (e) {}
  };

  const withdrawRef = async () => {
    setLoading(true);
    try {
      const res = await api.post('/ref/withdraw');
      if (res.data.success) {
        updateBalance(res.data.balance);
        fetchStats();
        toast.success(`Выведено ${res.data.withdrawn?.toFixed(2)}₽`);
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
    setLoading(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/?ref=${stats?.ref_link}`);
    toast.success('Ссылка скопирована!');
  };

  return (
    <div className="page ref-page" data-testid="ref-page">
      <h2><i className="fa-solid fa-users"></i> Партнёрская программа</h2>
      <p className="ref-desc">Приглашайте друзей и получайте 50% от их депозитов!</p>

      <div className="ref-link-box" data-testid="ref-link-box">
        <label>Ваша реферальная ссылка:</label>
        <div className="ref-link">
          <input type="text" value={`${window.location.origin}/?ref=${stats?.ref_link || ''}`} readOnly />
          <button onClick={copyLink}><i className="fa-solid fa-copy"></i></button>
        </div>
      </div>

      <div className="ref-stats">
        <div className="ref-stat">
          <i className="fa-solid fa-user-plus"></i>
          <div className="stat-value">{stats?.referalov || 0}</div>
          <div className="stat-label">Рефералов</div>
        </div>
        <div className="ref-stat">
          <i className="fa-solid fa-coins"></i>
          <div className="stat-value">{stats?.income?.toFixed(2) || '0.00'} ₽</div>
          <div className="stat-label">Доступно</div>
        </div>
        <div className="ref-stat">
          <i className="fa-solid fa-chart-line"></i>
          <div className="stat-value">{stats?.income_all?.toFixed(2) || '0.00'} ₽</div>
          <div className="stat-label">Всего заработано</div>
        </div>
      </div>

      <button className="btn-withdraw-ref" onClick={withdrawRef} disabled={loading || (stats?.income || 0) < 10} data-testid="withdraw-ref-btn">
        {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : `Вывести ${stats?.income?.toFixed(2) || '0.00'} ₽`}
      </button>
      <p className="ref-note">Минимум для вывода: 10₽</p>
    </div>
  );
};

// Crash Game with proper animation
const CrashGame = () => {
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const [bet, setBet] = useState(10);
  const [autoCashout, setAutoCashout] = useState(2.0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [currentMult, setCurrentMult] = useState(1.0);
  const [crashed, setCrashed] = useState(false);
  const [gamePhase, setGamePhase] = useState('waiting'); // waiting, countdown, flying, crashed
  const [hasBet, setHasBet] = useState(false);
  const [graphPoints, setGraphPoints] = useState([]);
  const [airplanePos, setAirplanePos] = useState({ x: 5, y: 90 });
  const [countdown, setCountdown] = useState(0);
  const [cashedOut, setCashedOut] = useState(false);
  const [crashPoint, setCrashPoint] = useState(0);

  const play = async () => {
    if (!user) return navigate('/login');
    if (user.balance < bet) return toast.error('Недостаточно средств');
    
    setLoading(true);
    setResult(null);
    setCrashed(false);
    setCurrentMult(1.0);
    setGraphPoints([]);
    setAirplanePos({ x: 5, y: 90 });
    setCashedOut(false);
    
    try {
      const res = await api.post('/games/crash/bet', { bet, auto_cashout: autoCashout });
      
      if (res.data.success) {
        updateBalance(res.data.balance);
        setCrashPoint(res.data.crash_point);
        setHasBet(true);
        
        // Countdown phase (5 seconds)
        setGamePhase('countdown');
        setCountdown(5);
        
        const countdownInterval = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(countdownInterval);
              startFlight(res.data);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
      setLoading(false);
      setGamePhase('waiting');
      setHasBet(false);
    }
  };

  const startFlight = (data) => {
    setGamePhase('flying');
    const crashAt = data.crash_point;
    let mult = 1.0;
    let points = [];
    
    const animate = () => {
      mult += 0.02 * (1 + mult * 0.02);
      const newMult = parseFloat(mult.toFixed(2));
      setCurrentMult(newMult);
      
      // Add point to graph
      points.push(newMult);
      setGraphPoints([...points]);
      
      // Update airplane position
      const x = Math.min(5 + (points.length / 100) * 80, 85);
      const y = Math.max(90 - Math.min((newMult - 1) * 12, 80), 10);
      setAirplanePos({ x, y });
      
      // Check for auto-cashout (only if not already cashed out)
      if (!cashedOut && hasBet && newMult >= autoCashout && data.status === 'win') {
        setCashedOut(true);
        setResult({ status: 'win', win: data.win });
        toast.success(`Автовывод! +${data.win?.toFixed(2)}₽ (x${autoCashout})`);
        // Continue flying even after cashout
      }
      
      // Continue flying until crash point
      if (mult >= crashAt) {
        setCrashed(true);
        setGamePhase('crashed');
        setHasBet(false);
        setLoading(false);
        
        // Only show lose if not cashed out
        if (!cashedOut && data.status !== 'win') {
          setResult({ status: 'lose' });
          toast.error(`💥 Crash на x${newMult}!`);
        }
      } else {
        setTimeout(animate, 50);
      }
    };
    animate();
  };

  const cashOut = async () => {
    if (!hasBet || gamePhase !== 'flying' || cashedOut) return;
    
    const win = bet * currentMult;
    setCashedOut(true);
    setResult({ status: 'win', win });
    updateBalance(user.balance + win - bet);
    toast.success(`💰 Забрали! +${win.toFixed(2)}₽ (x${currentMult.toFixed(2)})`);
    // Don't stop the game - let it continue flying for online effect
  };

  return (
    <div className="page game-page crash-page" data-testid="crash-page">
      <div className="game-container">
        <div className="game-board crash-board" data-testid="crash-board">
          <div className={`crash-display ${crashed ? 'crashed' : ''}`}>
            {/* Graph */}
            <div className="crash-graph-container">
              <svg className="crash-graph-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Grid lines */}
                <line x1="0" y1="75" x2="100" y2="75" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
                <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
                <line x1="0" y1="25" x2="100" y2="25" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
                
                {/* Multiplier curve */}
                {graphPoints.length > 1 && (
                  <path
                    d={`M 5 90 ${graphPoints.map((p, i) => 
                      `L ${5 + (i / graphPoints.length) * 80} ${90 - Math.min((p - 1) * 12, 80)}`
                    ).join(' ')}`}
                    fill="none"
                    stroke={crashed && !cashedOut ? '#ef4444' : '#10b981'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}
                
                {/* Fill under curve */}
                {graphPoints.length > 1 && (
                  <path
                    d={`M 5 90 ${graphPoints.map((p, i) => 
                      `L ${5 + (i / graphPoints.length) * 80} ${90 - Math.min((p - 1) * 12, 80)}`
                    ).join(' ')} L ${5 + ((graphPoints.length - 1) / graphPoints.length) * 80} 90 Z`}
                    fill={crashed && !cashedOut ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)'}
                  />
                )}
              </svg>
              
              {/* Airplane SVG (not emoji) */}
              {gamePhase !== 'waiting' && gamePhase !== 'countdown' && (
                <svg 
                  className={`crash-plane-svg ${crashed && !cashedOut ? 'crashed' : 'flying'}`}
                  style={{ 
                    left: `${airplanePos.x}%`, 
                    bottom: `${100 - airplanePos.y}%`,
                  }}
                  viewBox="0 0 24 24" 
                  width="32" 
                  height="32"
                >
                  <path 
                    fill={crashed && !cashedOut ? '#ef4444' : cashedOut ? '#fbbf24' : '#10b981'} 
                    d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
                  />
                </svg>
              )}
            </div>
            
            {/* Countdown / Multiplier display */}
            <div className="crash-mult-overlay">
              {gamePhase === 'countdown' ? (
                <div className="crash-countdown">
                  <div className="countdown-number">{countdown}</div>
                  <div className="countdown-label">Взлёт через...</div>
                </div>
              ) : (
                <>
                  <div className={`crash-multiplier ${crashed && !cashedOut ? 'red' : cashedOut ? 'gold' : ''}`}>
                    x{currentMult.toFixed(2)}
                  </div>
                  {crashed && !cashedOut && (
                    <div className="crash-label">💥 CRASHED!</div>
                  )}
                  {cashedOut && (
                    <div className="crash-win">+{result?.win?.toFixed(2)}₽</div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="game-controls" data-testid="crash-controls">
          <h2><i className="fa-solid fa-plane-up"></i> Crash</h2>
          <div className="control-group">
            <label>Ставка</label>
            <div className="bet-input">
              <button onClick={() => setBet(Math.max(1, bet / 2))} disabled={loading}>½</button>
              <input type="number" value={bet} onChange={e => setBet(Math.max(1, +e.target.value))} disabled={loading} data-testid="crash-bet-input" />
              <button onClick={() => setBet(Math.min(user?.balance || 1000, bet * 2))} disabled={loading}>×2</button>
            </div>
          </div>
          <div className="control-group">
            <label>Автовывод: x{autoCashout.toFixed(2)}</label>
            <input type="range" min="1.1" max="100" step="0.1" value={autoCashout} onChange={e => setAutoCashout(+e.target.value)} disabled={loading} />
          </div>
          <div className="quick-targets">
            {[1.5, 2, 3, 5, 10].map(t => (
              <button key={t} onClick={() => setAutoCashout(t)} className={autoCashout === t ? 'active' : ''} disabled={loading}>x{t}</button>
            ))}
          </div>
          
          {gamePhase === 'flying' && hasBet && !cashedOut ? (
            <button className="btn-start btn-cashout" onClick={cashOut} data-testid="crash-cashout-btn">
              <i className="fa-solid fa-parachute-box"></i> Забрать {(bet * currentMult).toFixed(2)}₽
            </button>
          ) : (
            <button className="btn-start" onClick={play} disabled={loading || gamePhase === 'flying' || gamePhase === 'countdown'} data-testid="crash-play-btn">
              {gamePhase === 'countdown' ? (
                <><i className="fa-solid fa-clock"></i> Ожидание взлёта...</>
              ) : gamePhase === 'flying' ? (
                <><i className="fa-solid fa-plane-up fa-bounce"></i> Летим...</>
              ) : (
                `Играть ${bet}₽`
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// X100 Game
const X100Game = () => {
  const { user, updateBalance } = useAuth();
  const navigate = useNavigate();
  const [bet, setBet] = useState(10);
  const [selectedCoef, setSelectedCoef] = useState(2);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  const coefficients = [2, 3, 10, 15, 20, 100];
  const colors = { 
    2: '#4ade80',   // Green
    3: '#60a5fa',   // Blue  
    10: '#f472b6',  // Pink
    15: '#fbbf24',  // Yellow/Gold
    20: '#a78bfa',  // Purple
    100: '#ef4444'  // Red (Jackpot)
  };

  // Exact wheel positions matching backend X100_WHEEL
  const wheelData = [
    2, 3, 2, 15, 2, 3, 2, 20, 2, 15, 2, 3, 2, 3, 2, 15, 2, 3, 10, 3, 2, 10, 2, 3, 2,
    100, // Position 25 - Jackpot
    2, 3, 2, 10, 2, 3, 2, 3, 2, 15, 2, 3, 2, 3, 2, 20, 2, 3, 2, 10, 2, 3, 2, 10,
    2, 3, 2, 15, 2, 3, 2, 3, 2, 10, 20, 3, 2, 3, 2, 15, 2, 10, 2, 3, 2, 20, 2, 3, 2,
    15, 2, 3, 2, 10, 2, 3, 2, 3, 2, 10, 2, 3, 2, 3, 2, 10, 2, 3, 2, 3, 2, 3, 2
  ];

  const play = async () => {
    if (!user) return navigate('/login');
    if (user.balance < bet) return toast.error('Недостаточно средств');
    
    setLoading(true);
    setSpinning(true);
    setResult(null);
    
    try {
      const res = await api.post('/games/x100/play', { bet, coef: selectedCoef });
      
      if (res.data.success) {
        // Calculate rotation to land on the correct position
        const segmentAngle = 360 / wheelData.length;
        // Rotate to position from the top (pointer at top)
        const targetRotation = rotation + (360 * 5) + (wheelData.length - res.data.position) * segmentAngle;
        setRotation(targetRotation);
        
        setTimeout(() => {
          setSpinning(false);
          setResult(res.data);
          updateBalance(res.data.balance);
          
          if (res.data.status === 'win') {
            toast.success(`🎉 Победа! +${res.data.win?.toFixed(2)}₽ (x${res.data.result_coef})`);
          } else {
            toast.error(`Выпало x${res.data.result_coef}. Вы выбрали x${selectedCoef}`);
          }
          setLoading(false);
        }, 4000);
      }
    } catch (e) {
      setSpinning(false);
      toast.error(e.response?.data?.detail || 'Ошибка');
      setLoading(false);
    }
  };

  const segmentAngle = 360 / wheelData.length;

  return (
    <div className="page game-page x100-page" data-testid="x100-page">
      <div className="game-container">
        <div className="game-board x100-board" data-testid="x100-board">
          <div className="x100-wheel-container">
            {/* SVG Wheel */}
            <svg 
              viewBox="0 0 200 200" 
              className="x100-wheel-svg"
              style={{ 
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none'
              }}
            >
              {wheelData.map((coef, i) => {
                const startAngle = i * segmentAngle;
                const endAngle = (i + 1) * segmentAngle;
                const startRad = (startAngle - 90) * Math.PI / 180;
                const endRad = (endAngle - 90) * Math.PI / 180;
                const x1 = 100 + 95 * Math.cos(startRad);
                const y1 = 100 + 95 * Math.sin(startRad);
                const x2 = 100 + 95 * Math.cos(endRad);
                const y2 = 100 + 95 * Math.sin(endRad);
                
                return (
                  <path
                    key={i}
                    d={`M 100 100 L ${x1} ${y1} A 95 95 0 0 1 ${x2} ${y2} Z`}
                    fill={colors[coef]}
                    stroke="#1a1a2e"
                    strokeWidth="0.3"
                  />
                );
              })}
              <circle cx="100" cy="100" r="35" fill="#1a1a2e" stroke="#fbbf24" strokeWidth="3"/>
            </svg>
            
            {/* Pointer at top */}
            <div className="x100-pointer"></div>
            
            {/* Center display */}
            <div className="x100-center">
              {result ? (
                <div className={`x100-result ${result.status}`}>
                  <div className="x100-result-coef" style={{ color: colors[result.result_coef] }}>x{result.result_coef}</div>
                  <div className="x100-result-win">{result.win > 0 ? `+${result.win?.toFixed(2)}₽` : '0₽'}</div>
                </div>
              ) : (
                <div className="x100-logo">x100</div>
              )}
            </div>
          </div>
        </div>
        
        <div className="game-controls" data-testid="x100-controls">
          <h2><i className="fa-solid fa-circle-notch"></i> X100</h2>
          
          <div className="control-group">
            <label>Выберите множитель</label>
            <div className="x100-coefs">
              {coefficients.map(c => (
                <button 
                  key={c} 
                  className={`x100-coef-btn ${selectedCoef === c ? 'active' : ''}`}
                  onClick={() => setSelectedCoef(c)}
                  style={{ 
                    backgroundColor: colors[c],
                    borderColor: selectedCoef === c ? '#fff' : 'transparent',
                    transform: selectedCoef === c ? 'scale(1.1)' : 'scale(1)'
                  }}
                  disabled={loading}
                >
                  x{c}
                </button>
              ))}
            </div>
          </div>
          
          <div className="control-group">
            <label>Ставка</label>
            <div className="bet-input">
              <button onClick={() => setBet(Math.max(1, bet / 2))} disabled={loading}>½</button>
              <input type="number" value={bet} onChange={e => setBet(Math.max(1, +e.target.value))} disabled={loading} data-testid="x100-bet-input" />
              <button onClick={() => setBet(Math.min(user?.balance || 1000, bet * 2))} disabled={loading}>×2</button>
            </div>
          </div>
          
          <div className="potential-win" style={{ 
            background: `linear-gradient(135deg, ${colors[selectedCoef]}20, transparent)`,
            borderLeft: `4px solid ${colors[selectedCoef]}`
          }}>
            При выигрыше x{selectedCoef}: <strong style={{ color: colors[selectedCoef] }}>{(bet * selectedCoef).toFixed(2)} ₽</strong>
          </div>
          
          <button className="btn-start" onClick={play} disabled={loading} data-testid="x100-play-btn">
            {loading ? (
              spinning ? <><i className="fa-solid fa-circle-notch fa-spin"></i> Крутится...</> : <i className="fa-solid fa-spinner fa-spin"></i>
            ) : <><i className="fa-solid fa-play"></i> Крутить</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// Policy Page
const PolicyPage = () => (
  <div className="page legal-page" data-testid="policy-page">
    <div className="legal-content">
      <h1><i className="fa-solid fa-shield-halved"></i> Политика конфиденциальности</h1>
      
      <section>
        <h3>1. Какая информация подлежит сбору</h3>
        <p>1.1. Сбору подлежат только сведения, обеспечивающие возможность поддержки обратной связи с пользователем.</p>
        <p>1.2. Некоторые действия пользователей автоматически сохраняются в журналах сервера:</p>
        <p>1.2.1. IP-адрес, данные о типе браузера;</p>
        <p>1.2.2. Надстройках, времени запроса и т. д.</p>
      </section>
      
      <section>
        <h3>2. Как используется полученная информация</h3>
        <p>2.1. Сведения, предоставленные пользователем, используются для связи с ним, в том числе для направления уведомлений.</p>
      </section>
      
      <section>
        <h3>3. Управление личными данными</h3>
        <p>3.1. Личные данные доступны для просмотра, изменения и удаления в личном кабинете пользователя.</p>
        <p>3.2. В целях предотвращения случайного удаления или повреждения данных информация хранится в резервных копиях в течение 7 дней и может быть восстановлена по запросу пользователя.</p>
      </section>
      
      <section>
        <h3>4. Предоставление данных третьим лицам</h3>
        <p>4.1. Личные данные пользователей могут быть переданы лицам, не связанным с настоящим сайтом, если это необходимо:</p>
        <p>4.1.1. Для соблюдения закона, нормативно-правового акта, исполнения решения суда;</p>
        <p>4.1.2. Для выявления или воспрепятствования мошенничеству;</p>
        <p>4.1.3. Для устранения технических неисправностей в работе сайта;</p>
        <p>4.1.4. Для предоставления информации на основании запроса уполномоченных государственных органов.</p>
      </section>
      
      <section>
        <h3>5. Безопасность данных</h3>
        <p>5.1. Администрация сайта принимает все меры для защиты данных пользователей от несанкционированного доступа.</p>
      </section>
      
      <section>
        <h3>6. Изменения</h3>
        <p>6.1. Обновления политики конфиденциальности публикуются на данной странице.</p>
      </section>
    </div>
  </div>
);

// Terms Page
const TermsPage = () => (
  <div className="page legal-page" data-testid="terms-page">
    <div className="legal-content">
      <h1><i className="fa-solid fa-file-contract"></i> Пользовательское соглашение</h1>
      
      <div className="legal-warning">
        <i className="fa-solid fa-exclamation-triangle"></i>
        Если Вы не согласны с условиями настоящего Пользовательского Соглашения, не авторизуйтесь на Сайте EASY MONEY и не используйте сервисы данного Сайта.
      </div>
      
      <section>
        <h3>1. Термины и определения</h3>
        <p>1.1.1 <strong>Сайт</strong> - совокупность информации, текстов, графических элементов, дизайна, изображений и иных результатов интеллектуальной деятельности, доступных по адресу EASY MONEY.</p>
        <p>1.1.2 <strong>Соглашение</strong> – настоящее Пользовательское Соглашение, являющееся Публичной офертой.</p>
        <p>1.1.3 <strong>Администратор</strong> – лицо, в коммерческом управлении которого находится Сайт.</p>
        <p>1.1.4 <strong>Пользователь</strong> – лицо, заключившее с Администратором Соглашение путем акцепта настоящей оферты.</p>
        <p>1.1.5 <strong>Монеты</strong> – виртуальная игровая единица Сайта, используемая для получения Услуги.</p>
      </section>
      
      <section>
        <h3>2. Предмет соглашения</h3>
        <p>2.1 Предметом настоящего Соглашения является предложение Администратора получать с использованием сервисов Сайта развлекательно-аттракционные Услуги.</p>
        <p>2.2 Лицо, акцептовавшее настоящую оферту, становится Пользователем и обязуется использовать Сайт только на условиях настоящего Соглашения.</p>
        <p>2.3 Пользование Услугами Сайта лицами, не обладающими полной дееспособностью, ЗАПРЕЩЕНО.</p>
      </section>
      
      <section>
        <h3>3. Услуги сайта</h3>
        <p>4.1 Услуги, оказываемые на Сайте, являются зрелищно-развлекательными и аттракционными (программа-симулятор).</p>
        <p>4.2 Неиспользованные виртуальные игровые единицы могут быть возвращены пользователю в соответствии со стоимостью их приобретения.</p>
      </section>
      
      <section>
        <h3>4. Порядок пользования</h3>
        <p>5.4 Запрещается использовать автокликер при игре на Сайте. При нарушении вы будете заблокированы.</p>
        <p>5.12 Пользователям ЗАПРЕЩЕНО регистрировать более 1 учетной записи без предварительного согласования с администрацией.</p>
        <p>5.17 ЗАПРЕЩЕНО промывать средства через перевод либо переводить с мультиаккаунтов на чистый аккаунт.</p>
      </section>
      
      <section>
        <h3>5. Оплата</h3>
        <p>6.1 Цены за монеты на Сайте устанавливаются Администратором и могут быть изменены по решению Администратора.</p>
        <p>6.6 Все оплаченные Услуги Сайта являются добровольными пожертвованиями со стороны Пользователя.</p>
      </section>
      
      <section>
        <h3>6. Ответственность</h3>
        <p>8.1 В случае нарушения Пользователем условий настоящего Соглашения, Администратор вправе заблокировать или удалить с Сайта аккаунт Пользователя.</p>
        <p>8.2 Администратор не отвечает за работоспособность Сайта и не гарантирует его бесперебойной работы.</p>
      </section>
    </div>
  </div>
);

// Admin Panel
const AdminLogin = () => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const login = async () => {
    setLoading(true);
    try {
      const res = await api.post('/admin/login', { password });
      if (res.data.success) {
        localStorage.setItem('adminToken', res.data.token);
        navigate('/apminpannelonlyadmins/dashboard');
      }
    } catch (e) {
      toast.error('Неверный пароль');
    }
    setLoading(false);
  };

  return (
    <div className="admin-login" data-testid="admin-login">
      <div className="admin-login-card">
        <img src="/logo.png" alt="EASY MONEY" />
        <h2>Админ панель</h2>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Пароль" data-testid="admin-password" />
        <button onClick={login} disabled={loading} data-testid="admin-login-btn">
          {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Войти'}
        </button>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [withdraws, setWithdraws] = useState([]);
  const [promos, setPromos] = useState([]);
  const [tab, setTab] = useState('stats');
  const [search, setSearch] = useState('');
  const [newPromo, setNewPromo] = useState({ name: '', reward: 100, limit: 100, type: 0, deposit_required: false, wager_multiplier: 3, bonus_percent: 0 });
  const [rtpSettings, setRtpSettings] = useState({});
  const [editingUser, setEditingUser] = useState(null);
  const navigate = useNavigate();

  const adminApi = axios.create({ baseURL: API });
  adminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('adminToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) navigate('/apminpannelonlyadmins');
    fetchData();
  }, [tab]);

  const fetchData = async () => {
    try {
      if (tab === 'stats' || tab === 'rtp') {
        const res = await adminApi.get('/admin/stats');
        if (res.data.success) {
          setStats(res.data);
          setRtpSettings(res.data.settings || {});
        }
      } else if (tab === 'users') {
        const res = await adminApi.get(`/admin/users?search=${search}`);
        if (res.data.success) setUsers(res.data.users);
      } else if (tab === 'withdraws') {
        const res = await adminApi.get('/admin/withdraws');
        if (res.data.success) setWithdraws(res.data.withdraws);
      } else if (tab === 'promos') {
        const res = await adminApi.get('/admin/promos');
        if (res.data.success) setPromos(res.data.promos);
      }
    } catch (e) {
      if (e.response?.status === 401) {
        localStorage.removeItem('adminToken');
        navigate('/apminpannelonlyadmins');
      }
    }
  };

  const updateWithdraw = async (id, status) => {
    try {
      await adminApi.put(`/admin/withdraw/${id}?status=${status}`);
      toast.success('Обновлено');
      fetchData();
    } catch (e) {
      toast.error('Ошибка');
    }
  };

  const createPromo = async () => {
    try {
      await adminApi.post('/admin/promo', newPromo);
      toast.success('Промокод создан');
      setNewPromo({ name: '', reward: 100, limit: 100, type: 0, deposit_required: false, wager_multiplier: 3, bonus_percent: 0 });
      fetchData();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Ошибка');
    }
  };

  const updateRTP = async () => {
    try {
      await adminApi.put('/admin/rtp', rtpSettings);
      toast.success('RTP обновлен');
    } catch (e) {
      toast.error('Ошибка');
    }
  };

  const updateUser = async () => {
    if (!editingUser) return;
    try {
      await adminApi.put('/admin/user', editingUser);
      toast.success('Пользователь обновлен');
      setEditingUser(null);
      fetchData();
    } catch (e) {
      toast.error('Ошибка');
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    navigate('/apminpannelonlyadmins');
  };

  const promoTypes = ['Баланс', 'Бонус к депозиту %', 'Фриспины', 'Без вейджера', 'Кешбэк'];

  return (
    <div className="admin-dashboard" data-testid="admin-dashboard">
      <div className="admin-sidebar">
        <div className="admin-logo">
          <img src="/logo.png" alt="EASY MONEY" />
          <span>Admin</span>
        </div>
        <nav>
          <button className={tab === 'stats' ? 'active' : ''} onClick={() => setTab('stats')}><i className="fa-solid fa-chart-pie"></i> Статистика</button>
          <button className={tab === 'rtp' ? 'active' : ''} onClick={() => setTab('rtp')}><i className="fa-solid fa-percent"></i> RTP</button>
          <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}><i className="fa-solid fa-users"></i> Пользователи</button>
          <button className={tab === 'withdraws' ? 'active' : ''} onClick={() => setTab('withdraws')}><i className="fa-solid fa-money-bill-transfer"></i> Выводы</button>
          <button className={tab === 'promos' ? 'active' : ''} onClick={() => setTab('promos')}><i className="fa-solid fa-ticket"></i> Промокоды</button>
          <button onClick={logout}><i className="fa-solid fa-sign-out"></i> Выход</button>
        </nav>
      </div>

      <div className="admin-content">
        {tab === 'stats' && stats && (
          <div className="admin-stats" data-testid="admin-stats">
            <h2>Статистика</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h4>Депозиты сегодня</h4>
                <div className="stat-value">{stats.payments.today?.toFixed(2)} ₽</div>
              </div>
              <div className="stat-card">
                <h4>Депозиты за неделю</h4>
                <div className="stat-value">{stats.payments.week?.toFixed(2)} ₽</div>
              </div>
              <div className="stat-card">
                <h4>Депозиты всего</h4>
                <div className="stat-value">{stats.payments.all?.toFixed(2)} ₽</div>
              </div>
              <div className="stat-card">
                <h4>Ожидающие выводы</h4>
                <div className="stat-value">{stats.withdrawals.pending_count} ({stats.withdrawals.pending_sum?.toFixed(2)} ₽)</div>
              </div>
              <div className="stat-card">
                <h4>Пользователей</h4>
                <div className="stat-value">{stats.users.all}</div>
              </div>
              <div className="stat-card">
                <h4>Новых сегодня</h4>
                <div className="stat-value">{stats.users.today}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'rtp' && (
          <div className="admin-rtp" data-testid="admin-rtp">
            <h2>Настройки RTP (Return To Player)</h2>
            <p className="rtp-desc">RTP определяет процент возврата игроку. Чем выше RTP, тем чаще игроки выигрывают.</p>
            <div className="rtp-grid">
              {['dice', 'mines', 'bubbles', 'wheel', 'crash', 'x100', 'keno', 'slots'].map(game => (
                <div key={game} className="rtp-item">
                  <label>{game.charAt(0).toUpperCase() + game.slice(1)} RTP</label>
                  <div className="rtp-input">
                    <input 
                      type="range" 
                      min="90" 
                      max="99.9" 
                      step="0.1"
                      value={rtpSettings[`${game}_rtp`] || 97}
                      onChange={e => setRtpSettings({...rtpSettings, [`${game}_rtp`]: parseFloat(e.target.value)})}
                    />
                    <span>{rtpSettings[`${game}_rtp`] || 97}%</span>
                  </div>
                </div>
              ))}
            </div>
            <button className="btn-save-rtp" onClick={updateRTP}>Сохранить RTP</button>
          </div>
        )}

        {tab === 'users' && (
          <div className="admin-users" data-testid="admin-users">
            <h2>Пользователи</h2>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyUp={e => e.key === 'Enter' && fetchData()} placeholder="Поиск..." />
            
            {editingUser && (
              <div className="edit-user-modal">
                <div className="edit-user-content">
                  <h3>Редактирование: {editingUser.name}</h3>
                  <div className="edit-field">
                    <label>Баланс</label>
                    <input type="number" value={editingUser.balance || 0} onChange={e => setEditingUser({...editingUser, balance: +e.target.value})} />
                  </div>
                  <div className="edit-field">
                    <label>Drain</label>
                    <input type="checkbox" checked={editingUser.is_drain || false} onChange={e => setEditingUser({...editingUser, is_drain: e.target.checked})} />
                  </div>
                  <div className="edit-field">
                    <label>Drain %</label>
                    <input type="number" value={editingUser.is_drain_chance || 20} onChange={e => setEditingUser({...editingUser, is_drain_chance: +e.target.value})} />
                  </div>
                  <div className="edit-field">
                    <label>Youtuber</label>
                    <input type="checkbox" checked={editingUser.is_youtuber || false} onChange={e => setEditingUser({...editingUser, is_youtuber: e.target.checked})} />
                  </div>
                  <div className="edit-field">
                    <label>Бан</label>
                    <input type="checkbox" checked={editingUser.is_ban || false} onChange={e => setEditingUser({...editingUser, is_ban: e.target.checked})} />
                  </div>
                  <div className="edit-buttons">
                    <button onClick={updateUser}>Сохранить</button>
                    <button onClick={() => setEditingUser(null)}>Отмена</button>
                  </div>
                </div>
              </div>
            )}
            
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Имя</th>
                  <th>Баланс</th>
                  <th>Депозит</th>
                  <th>IP</th>
                  <th>Дата</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className={u.is_ban ? 'banned' : ''}>
                    <td>{u.id.slice(0, 8)}</td>
                    <td>{u.name} {u.is_youtuber && '⭐'} {u.is_drain && '🎯'}</td>
                    <td>{u.balance?.toFixed(2)} ₽</td>
                    <td>{u.deposit?.toFixed(2)} ₽</td>
                    <td>{u.register_ip || '-'}</td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn-edit" onClick={() => setEditingUser({user_id: u.id, ...u})}>✏️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'withdraws' && (
          <div className="admin-withdraws" data-testid="admin-withdraws">
            <h2>Заявки на вывод</h2>
            <table>
              <thead>
                <tr>
                  <th>Пользователь</th>
                  <th>Сумма</th>
                  <th>Кошелёк</th>
                  <th>Баланс</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {withdraws.map(w => (
                  <tr key={w.id}>
                    <td>{w.user_name}</td>
                    <td>{w.amount?.toFixed(2)} ₽</td>
                    <td>{w.wallet}</td>
                    <td>{w.user_balance?.toFixed(2)} ₽</td>
                    <td>
                      <button className="btn-approve" onClick={() => updateWithdraw(w.id, 'completed')}>✓</button>
                      <button className="btn-reject" onClick={() => updateWithdraw(w.id, 'rejected')}>✗</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'promos' && (
          <div className="admin-promos" data-testid="admin-promos">
            <h2>Промокоды</h2>
            <div className="promo-form-advanced">
              <div className="promo-row">
                <input type="text" value={newPromo.name} onChange={e => setNewPromo({...newPromo, name: e.target.value})} placeholder="Название" />
                <select value={newPromo.type} onChange={e => setNewPromo({...newPromo, type: +e.target.value})}>
                  {promoTypes.map((t, i) => <option key={i} value={i}>{t}</option>)}
                </select>
              </div>
              <div className="promo-row">
                <input type="number" value={newPromo.reward} onChange={e => setNewPromo({...newPromo, reward: +e.target.value})} placeholder="Награда ₽" />
                <input type="number" value={newPromo.limit} onChange={e => setNewPromo({...newPromo, limit: +e.target.value})} placeholder="Лимит" />
              </div>
              <div className="promo-row">
                <input type="number" value={newPromo.wager_multiplier} onChange={e => setNewPromo({...newPromo, wager_multiplier: +e.target.value})} placeholder="Вейджер x" />
                <input type="number" value={newPromo.bonus_percent} onChange={e => setNewPromo({...newPromo, bonus_percent: +e.target.value})} placeholder="Бонус к депозиту %" />
              </div>
              <div className="promo-row">
                <label><input type="checkbox" checked={newPromo.deposit_required} onChange={e => setNewPromo({...newPromo, deposit_required: e.target.checked})} /> Требуется депозит</label>
                <button onClick={createPromo}>Создать</button>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Тип</th>
                  <th>Награда</th>
                  <th>Вейджер</th>
                  <th>Использовано</th>
                </tr>
              </thead>
              <tbody>
                {promos.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{promoTypes[p.type] || 'Баланс'}</td>
                    <td>{p.type === 1 ? `${p.bonus_percent}%` : `${p.reward}₽`}</td>
                    <td>x{p.wager_multiplier || 3}</td>
                    <td>{p.limited}/{p.limit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><i className="fa-solid fa-spinner fa-spin"></i></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

// Main App
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await api.get('/auth/me');
        if (res.data.success) setUser(res.data.user);
      } catch (e) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  };

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateBalance = (newBalance) => {
    setUser(prev => prev ? { ...prev, balance: newBalance } : null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateBalance }}>
      <BrowserRouter>
        <div className="App">
          <Toaster position="top-right" richColors />
          <Routes>
            <Route path="/apminpannelonlyadmins" element={<AdminLogin />} />
            <Route path="/apminpannelonlyadmins/dashboard" element={<AdminDashboard />} />
            <Route path="/*" element={
              <>
                <Header />
                <main>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/slots" element={<SlotsPage />} />
                    <Route path="/mines" element={<MinesGame />} />
                    <Route path="/dice" element={<DiceGame />} />
                    <Route path="/bubbles" element={<BubblesGame />} />
                    <Route path="/wheel" element={<WheelGame />} />
                    <Route path="/crash" element={<CrashGame />} />
                    <Route path="/x100" element={<X100Game />} />
                    <Route path="/policy" element={<PolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
                    <Route path="/bonus" element={<ProtectedRoute><Bonus /></ProtectedRoute>} />
                    <Route path="/ref" element={<ProtectedRoute><Referral /></ProtectedRoute>} />
                  </Routes>
                </main>
                <Footer />
              </>
            } />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
