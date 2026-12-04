import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePageStyles } from '../hooks/usePageStyles';

export function ClientLayout() {
  usePageStyles(['/styles/client/style.css', '/styles/client/footer.css']);
  const { user, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    navigate('/');
  };

  return (
    <div className="client-app">
      <header className={scrolled ? 'shadow' : ''}>
        <Link to="/" className="logo">
          <i className="bx bx-movie"></i> Movies
        </Link>
        <div
          className={`bx ${menuOpen ? 'bx-x' : 'bx-menu'}`}
          id="menu-icon"
          onClick={() => setMenuOpen((v) => !v)}
        />

        <ul className={`navbar ${menuOpen ? 'active' : ''}`}>
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'home-active' : '')}
              onClick={() => setMenuOpen(false)}
            >
              Trang chủ
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/movies"
              className={({ isActive }) => (isActive ? 'home-active' : '')}
              onClick={() => setMenuOpen(false)}
            >
              Phim
            </NavLink>
          </li>
          {isAdmin && (
            <li>
              <Link
                to="/admin/dashboard"
                style={{ color: '#ff9800', fontWeight: 'bold' }}
                onClick={() => setMenuOpen(false)}
              >
                Quản trị
              </Link>
            </li>
          )}
        </ul>

        <div className="user-auth-zone" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {user ? (
            <>
              <span style={{ color: '#fff', fontSize: '0.9rem' }}>
                Xin chào, <strong>{user.username}</strong>!
              </span>
              <a
                href="#logout"
                onClick={handleLogout}
                className="btn"
                style={{ padding: '6px 12px' }}
              >
                Đăng xuất
              </a>
            </>
          ) : (
            <Link to="/login" className="btn">
              Đăng nhập
            </Link>
          )}
        </div>
      </header>

      <Outlet />

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-section about">
            <Link to="/" className="logo">
              <i className="bx bxs-movie"></i> Movies
            </Link>
            <p className="footer-about">
              Nền tảng đặt vé xem phim trực tuyến hàng đầu với đa dạng thể loại phim và rạp chiếu khắp Việt Nam.
            </p>
            <div className="social">
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" title="Facebook">
                <i className="bx bxl-facebook"></i>
              </a>
              <a href="https://x.com/" target="_blank" rel="noreferrer" title="Twitter">
                <i className="bx bxl-twitter"></i>
              </a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" title="Instagram">
                <i className="bx bxl-instagram"></i>
              </a>
              <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" title="TikTok">
                <i className="bx bxl-tiktok"></i>
              </a>
            </div>
          </div>

          <div className="footer-section links">
            <h3>Liên kết nhanh</h3>
            <ul>
              <li><Link to="/">Trang chủ</Link></li>
              <li><Link to="/movies">Phim</Link></li>
              <li><a href="/#coming">Phim sắp chiếu</a></li>
            </ul>
          </div>

          <div className="footer-section contact">
            <h3>Liên hệ với chúng tôi</h3>
            <ul>
              <li><i className="bx bxs-map"></i> 123 Nguyễn Văn Linh, Quận 7, TP.HCM</li>
              <li><i className="bx bxs-phone"></i> +84 123 456 789</li>
              <li><i className="bx bxs-envelope"></i> info@moviesvietnam.com</li>
              <li><i className="bx bxs-time"></i> Thứ 2 - Chủ nhật: 8:00 - 22:00</li>
            </ul>
          </div>

          <div className="copyright">
            <p>&#169; 2026 Movies Vietnam. ReactJS + Spring Boot.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
