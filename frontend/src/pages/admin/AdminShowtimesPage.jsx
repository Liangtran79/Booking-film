import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { formatCurrency, formatDateVi } from '../../utils/format';

export function AdminShowtimesPage() {
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [movieId, setMovieId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [showDate, setShowDate] = useState('');
  const [startTime, setStartTime] = useState('19:00');
  const [price, setPrice] = useState('75000');
  const [message, setMessage] = useState('');

  const loadAll = async () => {
    const [st, m, r] = await Promise.all([
      api.get('/api/admin/showtimes'),
      api.get('/api/admin/movies'),
      api.get('/api/admin/rooms'),
    ]);
    setShowtimes(st || []);
    setMovies(m || []);
    setRooms(r || []);
    if (!movieId && m?.length) setMovieId(String(m[0].id));
    if (!roomId && r?.length) setRoomId(String(r[0].id));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { movieId, roomId, showDate, startTime, price };
    if (editingId) {
      await api.put(`/api/admin/showtimes/${editingId}`, payload);
      setMessage('Đã cập nhật suất chiếu.');
    } else {
      await api.post('/api/admin/showtimes', payload);
      setMessage('Đã tạo suất chiếu mới.');
    }
    setEditingId(null);
    await loadAll();
  };

  const handleEdit = (s) => {
    setEditingId(s.id);
    setMovieId(String(s.movie?.id || ''));
    setRoomId(String(s.room?.id || ''));
    setShowDate(s.showDate || '');
    setStartTime(String(s.startTime || '19:00').slice(0, 5));
    setPrice(String(s.price || 75000));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa suất chiếu này?')) return;
    await api.delete(`/api/admin/showtimes/${id}`);
    setMessage('Đã xóa suất chiếu.');
    await loadAll();
  };

  return (
    <>
      <h1 className="title">Quản lý Suất chiếu</h1>
      <ul className="breadcrumbs">
        <li><Link to="/admin/dashboard">Trang chủ</Link></li>
        <li className="divider">/</li>
        <li><a href="#showtimes" className="active">Suất chiếu</a></li>
      </ul>

      {message && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
          {message}
        </div>
      )}

      <div className="table-widget">
        <form onSubmit={handleSubmit} style={{ background: '#f8fafc', padding: '18px', borderRadius: '10px', marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '12px' }}>{editingId ? `Sửa suất chiếu #${editingId}` : 'Thêm suất chiếu mới'}</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div className="form-group">
              <label>Phim</label>
              <select required value={movieId} onChange={(e) => setMovieId(e.target.value)}>
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Phòng chiếu</label>
              <select required value={roomId} onChange={(e) => setRoomId(e.target.value)}>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Ngày chiếu</label>
              <input type="date" required value={showDate} onChange={(e) => setShowDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Giờ bắt đầu</label>
              <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Giá vé (VNĐ)</label>
              <input type="number" required min="1000" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" className="btn-submit">{editingId ? 'Cập nhật' : 'Thêm suất chiếu'}</button>
            {editingId && (
              <button type="button" className="btn-submit" style={{ background: '#64748b' }} onClick={() => setEditingId(null)}>
                Hủy
              </button>
            )}
          </div>
        </form>

        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Phim</th>
                <th>Phòng</th>
                <th>Ngày chiếu</th>
                <th>Giờ</th>
                <th>Giá vé</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {showtimes.map((s) => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td><strong>{s.movie?.title || '—'}</strong></td>
                  <td>{s.room?.name || '—'}</td>
                  <td>{formatDateVi(s.showDate)}</td>
                  <td>{String(s.startTime || '').slice(0, 5)}</td>
                  <td>{formatCurrency(s.price)}</td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn-submit" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleEdit(s)}>
                      Sửa
                    </button>
                    <button type="button" className="btn-submit" style={{ padding: '6px 12px', fontSize: '12px', background: '#dc2626' }} onClick={() => handleDelete(s.id)}>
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
