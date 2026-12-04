import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState({ loading: true, verified: false, message: '' });

  useEffect(() => {
    if (!token) {
      setStatus({ loading: false, verified: false, message: 'Thiếu mã xác thực.' });
      return;
    }
    api
      .get(`/api/auth/verify?token=${encodeURIComponent(token)}`)
      .then((res) => setStatus({ loading: false, verified: true, message: res.message }))
      .catch((err) => setStatus({ loading: false, verified: false, message: err.message }));
  }, [token]);

  return (
    <div style={{ padding: '140px 20px', maxWidth: '520px', margin: '0 auto', textAlign: 'center', color: '#fff' }}>
      {status.loading ? (
        <p>Đang xác thực email...</p>
      ) : (
        <div style={{ background: 'rgba(255,255,255,0.06)', padding: '32px', borderRadius: '12px' }}>
          <i
            className={`bx ${status.verified ? 'bx-check-circle' : 'bx-error-circle'}`}
            style={{ fontSize: '3.5rem', color: status.verified ? '#22c55e' : '#ef4444' }}
          />
          <h2 style={{ margin: '12px 0' }}>{status.verified ? 'Thành công' : 'Xác thực thất bại'}</h2>
          <p style={{ color: '#d1d5db', marginBottom: '20px' }}>{status.message}</p>
          <Link to="/login" className="btn">
            Đi tới Đăng nhập
          </Link>
        </div>
      )}
    </div>
  );
}
