import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePageStyles } from '../../hooks/usePageStyles';

export function LoginPage() {
  usePageStyles(['/styles/client/login.css']);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(searchParams.get('tab') === 'register');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const user = await login(loginEmail, loginPassword);
      const isAdmin = user.isStaff || (user.role && user.role.toLowerCase() === 'admin');
      navigate(isAdmin ? '/admin/dashboard' : '/');
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await register(regUsername, regEmail, regPassword);
      setSuccess('Đăng ký thành công! Vui lòng kiểm tra email để kích hoạt tài khoản.');
      setIsRegisterMode(false);
    } catch (err) {
      setError(err.message || 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: "url('/img/login.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <header>
        <Link to="/" className="logo">
          <i className="bx bx-movie"></i> Movies
        </Link>
        <ul className="navbar">
          <li><Link to="/">Trang chủ</Link></li>
          <li><Link to="/movies">Phim</Link></li>
        </ul>
      </header>

      <div className={`container ${isRegisterMode ? 'active' : ''}`} id="container">
        <div className="form-container sign-up">
          <form onSubmit={handleRegister}>
            <h1>Tạo Tài Khoản</h1>
            {error && isRegisterMode && <span style={{ color: '#e74c3c', fontSize: '0.85rem', marginBottom: '6px' }}>{error}</span>}
            <input
              type="text"
              placeholder="Tên người dùng"
              value={regUsername}
              onChange={(e) => setRegUsername(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Mật khẩu"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              required
            />
            <button type="submit" disabled={submitting}>
              {submitting ? 'Đang xử lý...' : 'Đăng Ký'}
            </button>
          </form>
        </div>

        <div className="form-container sign-in">
          <form onSubmit={handleLogin}>
            <h1>Đăng Nhập</h1>
            {error && !isRegisterMode && <span style={{ color: '#e74c3c', fontSize: '0.85rem', marginBottom: '6px' }}>{error}</span>}
            {success && <span style={{ color: '#2ecc71', fontSize: '0.85rem', marginBottom: '6px' }}>{success}</span>}
            <input
              type="text"
              placeholder="Email hoặc Tên đăng nhập"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Mật khẩu"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />
            <button type="submit" disabled={submitting}>
              {submitting ? 'Đang xử lý...' : 'Đăng Nhập'}
            </button>
          </form>
        </div>

        <div className="toggle-container">
          <div className="toggle">
            <div className="toggle-panel toggle-left">
              <h1>Chào Mừng Trở Lại!</h1>
              <p>Đăng nhập để đặt vé và quản lý lịch sử xem phim</p>
              <button type="button" className="hidden" onClick={() => { setError(''); setIsRegisterMode(false); }}>
                Đăng Nhập
              </button>
            </div>
            <div className="toggle-panel toggle-right">
              <h1>Xin Chào!</h1>
              <p>Đăng ký tài khoản để trải nghiệm đặt vé nhanh chóng</p>
              <button type="button" className="hidden" onClick={() => { setError(''); setIsRegisterMode(true); }}>
                Đăng Ký
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
