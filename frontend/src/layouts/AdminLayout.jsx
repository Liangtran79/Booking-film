import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePageStyles } from '../hooks/usePageStyles';

export function AdminLayout() {
  usePageStyles([
    '/styles/admin/style.css',
    '/styles/admin/dashboard.css',
    '/styles/admin/movie.css',
  ]);
  const { user, loading, isAdmin, logout } = useAuth();
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Đang kiểm tra quyền truy cập...</div>;
  }

  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      <section id="sidebar" className={sidebarHidden ? 'hide' : ''}>
        <Link to="/admin/dashboard" className="brand">
          <i className="bx bxs-film icon"></i>
          <span className="brand-text">Movies Cinema</span>
        </Link>

        <ul className="side-menu">
          <li>
            <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
              <i className="bx bxs-dashboard icon"></i> Tổng quan
            </NavLink>
          </li>
          <li className="divider" data-text="Quản lý">Quản lý</li>
          <li>
            <NavLink to="/admin/users" className={({ isActive }) => (isActive ? 'active' : '')}>
              <i className="bx bxs-user-account icon"></i> Tài khoản
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/movies" className={({ isActive }) => (isActive ? 'active' : '')}>
              <i className="bx bxs-movie icon"></i> Phim
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/rooms" className={({ isActive }) => (isActive ? 'active' : '')}>
              <i className="bx bxs-door-open icon"></i> Phòng chiếu
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/showtimes" className={({ isActive }) => (isActive ? 'active' : '')}>
              <i className="bx bxs-calendar icon"></i> Suất chiếu
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/bills" className={({ isActive }) => (isActive ? 'active' : '')}>
              <i className="bx bxs-receipt icon"></i> Hóa đơn &amp; Vé
            </NavLink>
          </li>
          <li className="divider" data-text="Hệ thống">Hệ thống</li>
          <li>
            <NavLink to="/admin/ai" className={({ isActive }) => (isActive ? 'active' : '')}>
              <i className="bx bxs-bot icon"></i> Trợ lý AI
            </NavLink>
          </li>
          <li>
            <Link to="/">
              <i className="bx bx-globe icon"></i> Trang khách hàng
            </Link>
          </li>
          <li>
            <a href="#logout" onClick={handleLogout}>
              <i className="bx bxs-log-out-circle icon"></i> Đăng xuất
            </a>
          </li>
        </ul>
      </section>

      <section id="content">
        <nav>
          <i
            className="bx bx-menu toggle-sidebar"
            onClick={() => setSidebarHidden((v) => !v)}
          />
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="form-group">
              <input type="text" placeholder="Tìm kiếm nhanh..." />
              <i className="bx bx-search icon"></i>
            </div>
          </form>
          <span className="divider"></span>
          <div className="profile" onClick={() => setProfileOpen((v) => !v)}>
            <img src="/admin/img/a1.jpg" alt="Admin" />
            <ul className={`profile-link ${profileOpen ? 'show' : ''}`}>
              <li>
                <Link to="/admin/dashboard">
                  <i className="bx bxs-user-circle icon"></i> {user.username}
                </Link>
              </li>
              <li>
                <a href="#logout" onClick={handleLogout}>
                  <i className="bx bxs-log-out-circle"></i> Đăng xuất
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <main>
          <Outlet />
        </main>
      </section>
    </div>
  );
}
