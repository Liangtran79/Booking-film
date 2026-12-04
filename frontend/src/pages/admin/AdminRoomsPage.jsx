import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

export function AdminRoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadRooms = async () => {
    const data = await api.get('/api/admin/rooms');
    setRooms(data || []);
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) {
      await api.put(`/api/admin/rooms/${editingId}`, { name });
      setMessage('Đã cập nhật phòng chiếu.');
    } else {
      await api.post('/api/admin/rooms', { name });
      setMessage('Đã thêm phòng chiếu.');
    }
    setName('');
    setEditingId(null);
    await loadRooms();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa phòng chiếu này?')) return;
    await api.delete(`/api/admin/rooms/${id}`);
    setMessage('Đã xóa phòng chiếu.');
    await loadRooms();
  };

  return (
    <>
      <h1 className="title">Quản lý Phòng chiếu</h1>
      <ul className="breadcrumbs">
        <li><Link to="/admin/dashboard">Trang chủ</Link></li>
        <li className="divider">/</li>
        <li><a href="#rooms" className="active">Phòng chiếu</a></li>
      </ul>

      {message && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
          {message}
        </div>
      )}

      <div className="table-widget">
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: '1 1 260px', marginBottom: 0 }}>
            <label>{editingId ? `Sửa phòng #${editingId}` : 'Thêm phòng chiếu mới'}</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Phòng IMAX 01"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-submit">
            {editingId ? 'Cập nhật' : 'Thêm phòng'}
          </button>
          {editingId && (
            <button type="button" className="btn-submit" style={{ background: '#64748b' }} onClick={() => { setEditingId(null); setName(''); }}>
              Hủy
            </button>
          )}
        </form>

        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên phòng</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td><strong>{r.name}</strong></td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn-submit"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => { setEditingId(r.id); setName(r.name); }}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="btn-submit"
                      style={{ padding: '6px 12px', fontSize: '12px', background: '#dc2626' }}
                      onClick={() => handleDelete(r.id)}
                    >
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
