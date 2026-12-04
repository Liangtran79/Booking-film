import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { formatDateVi, resolveImageUrl } from '../../utils/format';

export function AdminMoviesPage() {
  const [movies, setMovies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [message, setMessage] = useState('');

  const loadAll = async () => {
    const [m, c] = await Promise.all([
      api.get('/api/admin/movies'),
      api.get('/api/admin/categories'),
    ]);
    setMovies(m || []);
    setCategories(c || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setCategoryId(categories[0]?.id ? String(categories[0].id) : '');
    setReleaseDate('');
    setDescription('');
    setImageFile(null);
    setShowForm(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setTitle(m.title || '');
    setCategoryId(m.category?.id ? String(m.category.id) : '');
    setReleaseDate(m.releaseDate || '');
    setDescription(m.description || '');
    setImageFile(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append('title', title);
    if (categoryId) form.append('categoryId', categoryId);
    if (releaseDate) form.append('releaseDate', releaseDate);
    if (description) form.append('description', description);
    if (imageFile) form.append('imageFile', imageFile);

    if (editing) {
      await api.put(`/api/admin/movies/${editing.id}`, form);
      setMessage('Cập nhật phim thành công.');
    } else {
      await api.post('/api/admin/movies', form);
      setMessage('Thêm phim mới thành công.');
    }
    setShowForm(false);
    await loadAll();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa phim này?')) return;
    await api.delete(`/api/admin/movies/${id}`);
    setMessage('Đã xóa phim.');
    await loadAll();
  };

  return (
    <>
      <h1 className="title">Quản lý Phim</h1>
      <ul className="breadcrumbs">
        <li><Link to="/admin/dashboard">Trang chủ</Link></li>
        <li className="divider">/</li>
        <li><a href="#movies" className="active">Phim</a></li>
      </ul>

      {message && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
          {message}
        </div>
      )}

      <div className="table-widget">
        <div className="widget-title">
          <h3>Danh sách phim ({movies.length})</h3>
          <button type="button" className="btn-submit" onClick={openCreate}>
            <i className="bx bx-plus"></i> Thêm phim mới
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ background: '#f8fafc', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <h4 style={{ marginBottom: '14px' }}>{editing ? `Sửa phim #${editing.id}` : 'Thêm phim mới'}</h4>
            <div className="form-group">
              <label>Tên phim</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label>Thể loại</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">-- Chọn thể loại --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Ngày phát hành</label>
                <input type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Mô tả</label>
              <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Ảnh poster {editing ? '(để trống nếu giữ nguyên)' : ''}</label>
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </div>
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
                <th>Poster</th>
                <th>Tên phim</th>
                <th>Thể loại</th>
                <th>Khởi chiếu</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m.id}>
                  <td>#{m.id}</td>
                  <td>
                    <img
                      src={resolveImageUrl(m.image)}
                      alt={m.title}
                      style={{ width: '48px', height: '64px', objectFit: 'cover', borderRadius: '6px' }}
                    />
                  </td>
                  <td><strong>{m.title}</strong></td>
                  <td>{m.category?.name || '—'}</td>
                  <td>{formatDateVi(m.releaseDate)}</td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn-submit" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openEdit(m)}>
                      Sửa
                    </button>
                    <button type="button" className="btn-submit" style={{ padding: '6px 12px', fontSize: '12px', background: '#dc2626' }} onClick={() => handleDelete(m.id)}>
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
