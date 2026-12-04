import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { resolveImageUrl } from '../../utils/format';

export function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/categories').then((data) => setCategories(data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (categoryId) params.set('categoryId', categoryId);

    api
      .get(`/api/movies${params.toString() ? `?${params.toString()}` : ''}`)
      .then((data) => {
        if (active) setMovies(data || []);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [keyword, categoryId]);

  return (
    <section className="movies" style={{ paddingTop: '110px', minHeight: '75vh' }}>
      <div
        style={{
          maxWidth: '968px',
          margin: '0 auto 24px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2 className="heading" style={{ margin: 0, flex: '1 1 220px' }}>
          Danh Sách Phim
        </h2>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Tìm kiếm tên phim..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              border: '1px solid #333',
              background: '#16161d',
              color: '#fff',
              minWidth: '220px',
            }}
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              border: '1px solid #333',
              background: '#16161d',
              color: '#fff',
            }}
          >
            <option value="">Tất cả thể loại</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#ccc', padding: '40px' }}>Đang tải...</p>
      ) : movies.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#ccc', padding: '40px' }}>
          Không tìm thấy phim phù hợp.
        </p>
      ) : (
        <div className="movies-container">
          {movies.map((movie) => (
            <div className="box" key={movie.id}>
              <div className="box-img">
                <Link to={`/movie/${movie.id}`}>
                  <img src={resolveImageUrl(movie.image)} alt={movie.title} />
                </Link>
              </div>
              <h3>{movie.title}</h3>
              <span>
                120 min | <span>{movie.category?.name || 'Phim chiếu rạp'}</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
