import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateVi, resolveImageUrl } from '../../utils/format';

export function PaymentPage() {
  const { state } = useLocation();
  const { user } = useAuth();

  const [guestName, setGuestName] = useState(user?.username || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('momo');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBill, setConfirmedBill] = useState(null);

  if (!state || !state.showtimeId) {
    return (
      <div style={{ padding: '140px 20px', textAlign: 'center', color: '#ccc' }}>
        <h2>Chưa có thông tin đặt vé</h2>
        <Link to="/movies" className="btn" style={{ marginTop: '16px', display: 'inline-block' }}>
          Chọn phim ngay
        </Link>
      </div>
    );
  }

  const { showtimeId, movie, room, date, time, selectedSeats, totalPrice } = state;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/api/bookings', {
        showtimeId,
        movieId: movie?.id,
        roomId: room?.id,
        userId: user?.id || null,
        selectedSeats: selectedSeats.join(','),
        totalPrice,
        guestName,
        guestEmail,
        guestPhone,
        paymentMethod,
        date,
        time,
      });
      setConfirmedBill(res);
    } catch (err) {
      setError(err.message || 'Đặt vé thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBill) {
    return (
      <div style={{ padding: '130px 20px 80px', maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ background: 'rgba(255,255,255,0.06)', padding: '32px', borderRadius: '14px' }}>
          <i className="bx bx-check-circle" style={{ fontSize: '4rem', color: '#22c55e' }}></i>
          <h2 style={{ color: '#fff', margin: '12px 0' }}>Đặt Vé Thành Công!</h2>
          <p style={{ color: '#d1d5db', marginBottom: '20px' }}>
            Mã hóa đơn: <strong>#{confirmedBill.id}</strong> • Ghế: <strong>{confirmedBill.seats}</strong>
          </p>
          <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
            Tổng thanh toán: <strong style={{ color: '#ff2c1f' }}>{formatCurrency(confirmedBill.totalAmount)}</strong>
          </p>
          <Link to="/" className="btn">
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main style={{ padding: '115px 20px 70px', maxWidth: '980px', margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '28px' }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '24px', borderRadius: '12px' }}>
          <h2 style={{ color: '#fff', marginBottom: '18px' }}>Thông tin vé</h2>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <img
              src={resolveImageUrl(movie?.image)}
              alt={movie?.title}
              style={{ width: '100px', borderRadius: '8px', objectFit: 'cover' }}
            />
            <div style={{ color: '#d1d5db', fontSize: '0.95rem', lineHeight: 1.8 }}>
              <h3 style={{ color: '#fff', marginBottom: '6px' }}>{movie?.title}</h3>
              <div>Phòng chiếu: <strong>{room?.name}</strong></div>
              <div>Ngày chiếu: <strong>{formatDateVi(date)}</strong></div>
              <div>Giờ chiếu: <strong>{time}</strong></div>
              <div>Ghế: <strong>{selectedSeats.join(', ')}</strong></div>
              <div style={{ marginTop: '8px', fontSize: '1.1rem', color: '#ff2c1f' }}>
                Tổng cộng: <strong>{formatCurrency(totalPrice)}</strong>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ background: 'rgba(255,255,255,0.05)', padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <h2 style={{ color: '#fff', marginBottom: '6px' }}>Thông tin thanh toán</h2>
          {error && <div style={{ color: '#f87171', fontSize: '0.9rem' }}>{error}</div>}

          <label style={{ color: '#e5e7eb', fontSize: '0.9rem' }}>
            Họ và tên
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              style={{ width: '100%', padding: '10px', marginTop: '6px', borderRadius: '6px', border: '1px solid #374151', background: '#111827', color: '#fff' }}
            />
          </label>

          <label style={{ color: '#e5e7eb', fontSize: '0.9rem' }}>
            Email nhận vé
            <input
              type="email"
              required
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              style={{ width: '100%', padding: '10px', marginTop: '6px', borderRadius: '6px', border: '1px solid #374151', background: '#111827', color: '#fff' }}
            />
          </label>

          <label style={{ color: '#e5e7eb', fontSize: '0.9rem' }}>
            Số điện thoại
            <input
              type="tel"
              required
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              style={{ width: '100%', padding: '10px', marginTop: '6px', borderRadius: '6px', border: '1px solid #374151', background: '#111827', color: '#fff' }}
            />
          </label>

          <div style={{ color: '#e5e7eb', fontSize: '0.9rem' }}>
            Phương thức thanh toán
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
              {[
                { id: 'momo', label: 'Ví MoMo' },
                { id: 'vnpay', label: 'VNPay' },
                { id: 'banking', label: 'Chuyển khoản' },
              ].map((m) => (
                <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.id}
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                  />
                  {m.label}
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn" disabled={submitting} style={{ marginTop: '8px', cursor: 'pointer' }}>
            {submitting ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
          </button>
        </form>
      </div>
    </main>
  );
}
