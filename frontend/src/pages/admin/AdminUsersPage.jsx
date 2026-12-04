import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Customer');
  const [isStaff, setIsStaff] = useState(false);
  const [message, setMessage] = useState('');

  const loadUsers = async () => {
    const data = await api.get('/api/admin/users');
    setUsers(data || []);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('Customer');
    setIsStaff(false);
    setShowForm(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setUsername(u.username || '');
    setEmail(u.email || '');
    setPassword('');
    setRole(u.role || 'Customer');
    setIsStaff(Boolean(u.isStaff));
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await api.put(`/api/admin/users/${editing.id}`, {
        username,
        email,
        role,
        isStaff,
        newPassword: password || undefined,
      });
      setMessage('Đã cập nhật tài khoản.');
    } else {
      await api.post('/api/admin/users', { username, email, password, role, isStaff });
      setMessage('Đã tạo tài khoản mới.');
    }
    setShowForm(false);
    await loadUsers();
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Xóa người dùng #${id}?`)) return;
    await api.delete(`/api/admin/users/${id}`);
    setMessage('Đã xóa tài khoản.');
    await loadUsers();
  };

  return (
    <>
      <h1 className="title">Quản lý Tài khoản</h1>
      <ul className="breadcrumbs">
        <li><Link to="/admin/dashboard">Trang chủ</Link></li>
        <li className="divider">/</li>
        <li><a href="#users" className="active">Tài khoản</a></li>
      </ul>

      {message && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
          {message}
        </div>
      )}

      <div className="table-widget">
        <div className="widget-title">
          <h3>Danh sách người dùng ({users.length})</h3>
          <button type="button" className="btn-submit" onClick={openCreate}>
            <i className="bx bx-plus"></i> Thêm tài khoản
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ background: '#f8fafc', padding: '18px', borderRadius: '10px', marginBottom: '20px' }}>
            <h4 style={{ marginBottom: '12px' }}>{editing ? `Sửa tài khoản #${editing.id}` : 'Tạo tài khoản mới'}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div className="form-group">
                <label>Tên đăng nhập</label>
                <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label>{editing ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu'}</label>
                <input type="password" required={!editing} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Vai trò</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="Customer">Customer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '10px 0' }}>
              <input type="checkbox" checked={isStaff} onChange={(e) => setIsStaff(e.target.checked)} />
              Quyền quản trị (Staff / Admin)
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn-submit">Lưu</button>
              <button type="button" className="btn-submit" style={{ background: '#64748b' }} onClick={() => setShowForm(false)}>
                Hủy
              </button>
            </div>
          </form>
        )}

        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Xác thực</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td><strong>{u.username}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.isStaff ? 'Admin / Staff' : u.role}</td>
                  <td>{u.emailVerified ? 'Đã xác thực' : 'Chưa'}</td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn-submit" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openEdit(u)}>
                      Sửa
                    </button>
                    <button type="button" className="btn-submit" style={{ padding: '6px 12px', fontSize: '12px', background: '#dc2626' }} onClick={() => handleDelete(u.id)}>
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
