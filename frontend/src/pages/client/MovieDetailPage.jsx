import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { usePageStyles } from '../../hooks/usePageStyles';
import { formatDateVi, resolveImageUrl } from '../../utils/format';

export function MovieDetailPage() {
  usePageStyles(['/styles/client/detail.css']);
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [relatedMovies, setRelatedMovies] = useState([]);
  const [showDates, setShowDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [times, setTimes] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedDate('');
    setRooms([]);
    setSelectedRoom(null);
    setTimes([]);
    setSelectedTime('');

    api
      .get(`/api/movies/${id}/detail`)
      .then((data) => {
        if (!active) return;
        setMovie(data.movie);
        setRelatedMovies(data.relatedMovies || []);
        const dates = data.showDates || [];
        setShowDates(dates);
        if (dates.length > 0) {
          setSelectedDate(dates[0]);
        }
      })
      .catch(() => active && setMovie(null))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!selectedDate) {
      setRooms([]);
      setSelectedRoom(null);
      setTimes([]);
      return;
    }
    api
      .get(`/api/showtimes/rooms?movieId=${id}&date=${selectedDate}`)
      .then((data) => {
        setRooms(data || []);
        setSelectedRoom(data && data.length > 0 ? data[0] : null);
        setSelectedTime('');
      })
      .catch(() => setRooms([]));
  }, [id, selectedDate]);

  useEffect(() => {
    if (!selectedDate || !selectedRoom) {
      setTimes([]);
      return;
    }
    api
      .get(
        `/api/showtimes/times?movieId=${id}&roomId=${selectedRoom.id}&date=${selectedDate}`
      )
      .then((data) => {
        setTimes(data || []);
        setSelectedTime(data && data.length > 0 ? data[0] : '');
      })
      .catch(() => setTimes([]));
  }, [id, selectedDate, selectedRoom]);

  const handleBookSeats = () => {
    if (!selectedDate || !selectedRoom || !selectedTime) return;
    const params = new URLSearchParams({
      movieId: id,
      roomId: selectedRoom.id,
      date: selectedDate,
      time: selectedTime,
    });
    navigate(`/booking/seats?${params.toString()}`);
  };

  if (loading) {
    return (
      <div style={{ padding: '140px 20px', textAlign: 'center', color: '#ccc' }}>
        Đang tải thông tin phim...
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ padding: '140px 20px', textAlign: 'center', color: '#ccc' }}>
        <h2>Không tìm thấy phim</h2>
        <Link to="/movies" className="btn" style={{ marginTop: '16px', display: 'inline-block' }}>
          Quay lại danh sách phim
        </Link>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: '95px', paddingBottom: '50px', maxWidth: '1060px', margin: '0 auto', paddingLeft: '20px', paddingRight: '20px' }}>
      <div
        className="movie-detail-container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(240px, 320px) 1fr',
          gap: '32px',
          alignItems: 'start',
          marginBottom: '40px',
        }}
      >
        <div>
          <img
            src={resolveImageUrl(movie.image)}
            alt={movie.title}
            style={{ width: '100%', borderRadius: '12px', objectFit: 'cover', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}
          />
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '12px', color: '#fff' }}>{movie.title}</h1>
          <p style={{ color: '#ff2c1f', fontWeight: 600, marginBottom: '12px' }}>
            Thể loại: {movie.category?.name || 'Đang cập nhật'} • Khởi chiếu:{' '}
            {formatDateVi(movie.releaseDate)}
          </p>
          <p style={{ color: '#d1d5db', lineHeight: 1.7, marginBottom: '24px' }}>
            {movie.description || 'Chưa có mô tả chi tiết cho bộ phim này.'}
          </p>
        </div>
      </div>

      {/* Booking Steps */}
      <div
        style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '40px',
        }}
      >
        <h2 style={{ marginBottom: '20px', fontSize: '1.35rem', color: '#fff' }}>
          Đặt Vé Xem Phim
        </h2>

        {showDates.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>Hiện chưa có suất chiếu cho phim này.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div>
              <h4 style={{ marginBottom: '10px', color: '#e5e7eb' }}>1. Chọn ngày chiếu</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {showDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 600,
                      background: selectedDate === d ? '#ff2c1f' : 'rgba(255,255,255,0.12)',
                      color: '#fff',
                    }}
                  >
                    {formatDateVi(d)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ marginBottom: '10px', color: '#e5e7eb' }}>2. Chọn phòng chiếu</h4>
              {rooms.length === 0 ? (
                <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Không có phòng chiếu trong ngày này.</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {rooms.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRoom(r)}
                      style={{
                        padding: '10px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        background:
                          selectedRoom?.id === r.id ? '#ff2c1f' : 'rgba(255,255,255,0.12)',
                        color: '#fff',
                      }}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 style={{ marginBottom: '10px', color: '#e5e7eb' }}>3. Chọn giờ chiếu</h4>
              {times.length === 0 ? (
                <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Không có suất chiếu khả dụng.</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {times.map((t) => {
                    const label = String(t).slice(0, 5);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTime(t)}
                        style={{
                          padding: '10px 18px',
                          borderRadius: '6px',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 600,
                          background:
                            selectedTime === t ? '#ff2c1f' : 'rgba(255,255,255,0.12)',
                          color: '#fff',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                className="btn"
                disabled={!selectedDate || !selectedRoom || !selectedTime}
                onClick={handleBookSeats}
                style={{
                  opacity: !selectedDate || !selectedRoom || !selectedTime ? 0.5 : 1,
                  cursor: !selectedDate || !selectedRoom || !selectedTime ? 'not-allowed' : 'pointer',
                }}
              >
                Tiếp tục chọn ghế
              </button>
            </div>
          </div>
        )}
      </div>

      {relatedMovies.length > 0 && (
        <section className="movies" style={{ padding: 0 }}>
          <h2 className="heading">Phim Liên Quan</h2>
          <div className="movies-container">
            {relatedMovies.map((m) => (
              <div className="box" key={m.id}>
                <div className="box-img">
                  <Link to={`/movie/${m.id}`}>
                    <img src={resolveImageUrl(m.image)} alt={m.title} />
                  </Link>
                </div>
                <h3>{m.title}</h3>
                <span>{m.category?.name || 'Phim chiếu rạp'}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
