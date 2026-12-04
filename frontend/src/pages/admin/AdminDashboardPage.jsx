import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { formatCurrency, formatDateVi } from '../../utils/format';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/admin/dashboard')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Đang tải dữ liệu tổng quan...</p>;
  if (!data) return <p>Không thể tải dữ liệu tổng quan.</p>;

  return (
    <>
      <h1 className="title">Tổng quan hệ thống</h1>
      <ul className="breadcrumbs">
        <li><Link to="/admin/dashboard">Trang chủ</Link></li>
        <li className="divider">/</li>
        <li><a href="#top" className="active">Tổng quan</a></li>
      </ul>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon blue"><i className="bx bx-dollar-circle"></i></div>
          <div className="kpi-info">
            <span className="kpi-label">Tổng doanh thu</span>
            <h3 className="kpi-value">{formatCurrency(data.totalRevenue)}</h3>
            <span className="kpi-sub">{data.totalBills} hóa đơn đã ghi nhận</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon green"><i className="bx bxs-coupon"></i></div>
          <div className="kpi-info">
            <span className="kpi-label">Tổng vé đã bán</span>
            <h3 className="kpi-value">{data.totalTicketsSold}</h3>
            <span className="kpi-sub">{data.totalShowtimes} suất chiếu</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon orange"><i className="bx bxs-film"></i></div>
          <div className="kpi-info">
            <span className="kpi-label">Kho phim</span>
            <h3 className="kpi-value">{data.totalMovies}</h3>
            <span className="kpi-sub">
              {data.nowPlayingCount} đang chiếu • {data.comingSoonCount} sắp chiếu
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon purple"><i className="bx bxs-user-detail"></i></div>
          <div className="kpi-info">
            <span className="kpi-label">Người dùng &amp; Phòng</span>
            <h3 className="kpi-value">{data.totalUsers}</h3>
            <span className="kpi-sub">
              {data.verifiedUsersCount} đã xác thực • {data.totalRooms} phòng chiếu
            </span>
          </div>
        </div>
      </div>

      <div className="data" style={{ marginTop: '24px' }}>
        <div className="content-data">
          <div className="head">
            <h3>Doanh thu theo phim</h3>
            <Link to="/admin/movies" className="btn-link">Xem phim</Link>
          </div>
          <div className="table-responsive">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Tên phim</th>
                  <th>Số vé</th>
                  <th>Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {(data.revenueByMovie || []).map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.movieTitle}</td>
                    <td>{item.ticketCount}</td>
                    <td><strong>{formatCurrency(item.totalRevenue)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="content-data">
          <div className="head">
            <h3>Phim mới cập nhật</h3>
            <Link to="/admin/movies" className="btn-link">Quản lý</Link>
          </div>
          <div className="table-responsive">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên phim</th>
                  <th>Ngày chiếu</th>
                </tr>
              </thead>
              <tbody>
                {(data.recentMovies || []).map((m) => (
                  <tr key={m.id}>
                    <td>#{m.id}</td>
                    <td>{m.title}</td>
                    <td>{formatDateVi(m.releaseDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="content-data" style={{ marginTop: '24px' }}>
        <div className="head">
          <h3>Hóa đơn gần đây</h3>
          <Link to="/admin/bills" className="btn-link">Xem tất cả</Link>
        </div>
        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Mã HĐ</th>
                <th>Khách hàng</th>
                <th>Phim</th>
                <th>Ghế</th>
                <th>Số lượng</th>
                <th>Tổng tiền</th>
              </tr>
            </thead>
            <tbody>
              {(data.recentBills || []).map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td>{b.guestName || b.user?.username || 'Khách vãng lai'}</td>
                  <td>{b.showtime?.movie?.title || '—'}</td>
                  <td>{b.seats}</td>
                  <td>{b.quantity}</td>
                  <td><strong>{formatCurrency(b.totalAmount)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
