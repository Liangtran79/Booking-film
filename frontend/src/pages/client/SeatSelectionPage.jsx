import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import { usePageStyles } from '../../hooks/usePageStyles';
import { formatCurrency, formatDateVi, resolveImageUrl } from '../../utils/format';

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function SeatSelectionPage() {
  usePageStyles(['/styles/client/chair.css']);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const showtimeIdParam = searchParams.get('showtimeId');
  const movieId = searchParams.get('movieId');
  const roomId = searchParams.get('roomId');
  const date = searchParams.get('date');
  const time = searchParams.get('time');

  const [movie, setMovie] = useState(null);
  const [room, setRoom] = useState(null);
  const [showtimeId, setShowtimeId] = useState(null);
  const [showDate, setShowDate] = useState(date || '');
  const [startTime, setStartTime] = useState(time || '');
  const [price, setPrice] = useState(75000);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    async function load() {
      try {
        if (showtimeIdParam) {
          const st = await api.get(`/api/showtimes/${showtimeIdParam}`);
          if (!active) return;
          setShowtimeId(st.showtimeId);
          setMovie(st.movie);
          setRoom(st.room);
          setShowDate(st.showDate);
          setStartTime(String(st.startTime || '').slice(0, 5));
          setPrice(Number(st.price || 75000));
          setBookedSeats(st.bookedSeats || []);
        } else if (movieId && roomId && date && time) {
          const [detailRes, roomsRes, showRes] = await Promise.all([
            api.get(`/api/movies/${movieId}`),
            api.get(`/api/showtimes/rooms?movieId=${movieId}&date=${date}`),
            api.get(
              `/api/showtimes/details?movieId=${movieId}&roomId=${roomId}&date=${date}&time=${encodeURIComponent(
                time.length === 5 ? `${time}:00` : time
              )}`
            ),
          ]);
          if (!active) return;
          setMovie(detailRes);
          setRoom((roomsRes || []).find((r) => String(r.id) === String(roomId)) || { id: roomId, name: `Phòng ${roomId}` });
          setShowtimeId(showRes.showtimeId);
          setShowDate(date);
          setStartTime(String(time).slice(0, 5));
          setPrice(Number(showRes.price || 75000));
          setBookedSeats(showRes.bookedSeats || []);
        } else {
          setError('Thiếu thông tin suất chiếu.');
        }
      } catch (e) {
        if (active) setError(e.message || 'Không thể tải thông tin suất chiếu.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [showtimeIdParam, movieId, roomId, date, time]);

  const bookedSet = useMemo(() => new Set(bookedSeats), [bookedSeats]);

  const toggleSeat = (code) => {
    if (bookedSet.has(code)) return;
    setSelectedSeats((prev) =>
      prev.includes(code) ? prev.filter((s) => s !== code) : [...prev, code]
    );
  };

  const totalPrice = selectedSeats.length * price;

  const handleContinue = () => {
    if (selectedSeats.length === 0) return;
    navigate('/booking/payment', {
      state: {
        showtimeId,
        movie,
        room,
        date: showDate,
        time: startTime,
        selectedSeats,
        ticketPrice: price,
        totalPrice,
      },
    });
  };

  if (loading) {
    return (
      <div style={{ padding: '140px 20px', textAlign: 'center', color: '#ccc' }}>
        Đang tải sơ đồ ghế...
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div style={{ padding: '140px 20px', textAlign: 'center', color: '#ccc' }}>
        <p style={{ color: '#f87171', marginBottom: '16px' }}>{error || 'Không tìm thấy suất chiếu'}</p>
        <Link to="/movies" className="btn">
          Quay lại danh sách phim
        </Link>
      </div>
    );
  }

  return (
    <main className="movie-container" style={{ paddingTop: '110px', paddingBottom: '60px' }}>
      <div className="booking-summary">
        <h2>Thông tin đặt vé</h2>
        <div className="summary-details">
          <div className="movie-poster">
            <img src={resolveImageUrl(movie.image)} alt={movie.title} />
          </div>
          <div className="booking-info">
            <h3>{movie.title}</h3>
            <div className="info-row">
              <div className="info-label">Ngày chiếu:</div>
              <div>{formatDateVi(showDate)}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Giờ chiếu:</div>
              <div>{startTime}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Phòng chiếu:</div>
              <div>{room?.name || 'Phòng chiếu'}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Giá vé:</div>
              <div>{formatCurrency(price)} / ghế</div>
            </div>
          </div>
        </div>
      </div>

      <section className="seat-selection">
        <h2>Chọn ghế ngồi</h2>
        <div className="screen-info" style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h4 className="screen-label" style={{ marginBottom: '8px' }}>Màn hình</h4>
          <div
            style={{
              width: '70%',
              height: '6px',
              background: '#ff2c1f',
              borderRadius: '3px',
              margin: '0 auto',
              boxShadow: '0 0 15px #ff2c1f',
            }}
          />
        </div>

        <div className="seat-legend" style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '24px' }}>
          <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="seat-example available" style={{ width: 22, height: 22, background: '#2d2d3a', borderRadius: 4 }} />
            <span>Ghế trống</span>
          </div>
          <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="seat-example selected" style={{ width: 22, height: 22, background: '#ff2c1f', borderRadius: 4 }} />
            <span>Ghế đang chọn</span>
          </div>
          <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="seat-example booked" style={{ width: 22, height: 22, background: '#6b7280', borderRadius: 4 }} />
            <span>Ghế đã đặt</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center', marginBottom: '28px' }}>
          {ROWS.map((row) => (
            <div key={row} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ width: '24px', color: '#9ca3af', fontWeight: 600 }}>{row}</span>
              {COLS.map((col) => {
                const code = `${row}${col < 10 ? '0' : ''}${col}`;
                const isBooked = bookedSet.has(code);
                const isSelected = selectedSeats.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    disabled={isBooked}
                    onClick={() => toggleSeat(code)}
                    style={{
                      width: '38px',
                      height: '36px',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: isBooked ? 'not-allowed' : 'pointer',
                      background: isBooked ? '#6b7280' : isSelected ? '#ff2c1f' : '#2d2d3a',
                      color: '#fff',
                      opacity: isBooked ? 0.55 : 1,
                    }}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.06)',
            padding: '18px 24px',
            borderRadius: '10px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div>
            <div>
              Ghế đã chọn:{' '}
              <strong style={{ color: '#ff2c1f' }}>
                {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Chưa chọn'}
              </strong>
            </div>
            <div style={{ marginTop: '4px' }}>
              Tổng tiền: <strong>{formatCurrency(totalPrice)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn"
            disabled={selectedSeats.length === 0}
            onClick={handleContinue}
            style={{
              opacity: selectedSeats.length === 0 ? 0.5 : 1,
              cursor: selectedSeats.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Tiếp tục thanh toán
          </button>
        </div>
      </section>
    </main>
  );
}
