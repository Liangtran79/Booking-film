import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { formatCurrency } from '../../utils/format';

export function AdminBillsPage() {
  const [bills, setBills] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [message, setMessage] = useState('');

  const loadBills = async (p = page, kw = keyword) => {
    const params = new URLSearchParams({ page: String(p), size: '10' });
    if (kw.trim()) params.set('keyword', kw.trim());
    const data = await api.get(`/api/admin/bills?${params.toString()}`);
    setBills(data.content || []);
    setTotalPages(data.totalPages || 0);
    setPage(data.number || 0);
  };

  useEffect(() => {
    loadBills(0, keyword);
  }, [keyword]);

  const handleDelete = async (id) => {
    if (!window.confirm(`Xóa hóa đơn #${id}?`)) return;
    await api.delete(`/api/admin/bills/${id}`);
    setMessage(`Đã xóa hóa đơn #${id}.`);
    await loadBills(page, keyword);
  };

  return (
    <>
      <h1 className="title">Quản lý Hóa đơn &amp; Vé</h1>
      <ul className="breadcrumbs">
        <li><Link to="/admin/dashboard">Trang chủ</Link></li>
        <li className="divider">/</li>
        <li><a href="#bills" className="active">Hóa đơn &amp; Vé</a></li>
      </ul>

      {message && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
          {message}
        </div>
      )}

      <div className="table-widget">
        <div className="widget-title" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <h3>Danh sách hóa đơn</h3>
          <input
            type="text"
            placeholder="Tìm theo tên, email, ghế..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', minWidth: '240px' }}
          />
        </div>

        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Khách hàng</th>
                <th>Email / SĐT</th>
                <th>Phim</th>
                <th>Ghế</th>
                <th>SL</th>
                <th>Tổng tiền</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td><strong>{b.guestName || b.user?.username || 'Khách'}</strong></td>
                  <td>
                    <div>{b.guestEmail || b.user?.email || '—'}</div>
                    <small style={{ color: '#64748b' }}>{b.guestPhone || ''}</small>
                  </td>
                  <td>{b.showtime?.movie?.title || '—'}</td>
                  <td>{b.seats}</td>
                  <td>{b.quantity}</td>
                  <td><strong>{formatCurrency(b.totalAmount)}</strong></td>
                  <td>
                    <button
                      type="button"
                      className="btn-submit"
                      style={{ padding: '6px 12px', fontSize: '12px', background: '#dc2626' }}
                      onClick={() => handleDelete(b.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '18px' }}>
            {Array.from({ length: totalPages }, (_, idx) => (
              <button
                key={idx}
                type="button"
                className="btn-submit"
                style={{
                  padding: '6px 12px',
                  background: idx === page ? '#1d4ed8' : '#e2e8f0',
                  color: idx === page ? '#fff' : '#0f172a',
                }}
                onClick={() => loadBills(idx, keyword)}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
