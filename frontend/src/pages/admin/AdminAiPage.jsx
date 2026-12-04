import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';

export function AdminAiPage() {
  const [status, setStatus] = useState({ available: false, model: 'qwen2.5:3b' });
  const [movies, setMovies] = useState([]);

  const [question, setQuestion] = useState('');
  const [sqlResult, setSqlResult] = useState(null);
  const [sqlLoading, setSqlLoading] = useState(false);

  const [selectedMovieId, setSelectedMovieId] = useState('');
  const [promoDraft, setPromoDraft] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMsg, setPromoMsg] = useState('');
  const [promoErr, setPromoErr] = useState('');

  useEffect(() => {
    Promise.all([api.get('/api/admin/ai/status'), api.get('/api/admin/movies')])
      .then(([st, mv]) => {
        setStatus(st || { available: false, model: 'qwen2.5:3b' });
        setMovies(mv || []);
        if (mv?.length) setSelectedMovieId(String(mv[0].id));
      })
      .catch(() => {});
  }, []);

  const handleRunSql = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setSqlLoading(true);
    try {
      const res = await api.post('/api/admin/ai/sql', { question });
      setSqlResult(res);
    } finally {
      setSqlLoading(false);
    }
  };

  const handleGeneratePromo = async (e) => {
    e.preventDefault();
    if (!selectedMovieId) return;
    setPromoLoading(true);
    setPromoMsg('');
    setPromoErr('');
    try {
      const res = await api.post('/api/admin/ai/promo/generate', {
        movieId: Number(selectedMovieId),
      });
      setPromoDraft(res.draft || '');
    } catch (err) {
      setPromoErr(err.message);
    } finally {
      setPromoLoading(false);
    }
  };

  const handleSendTelegram = async (e) => {
    e.preventDefault();
    setPromoMsg('');
    setPromoErr('');
    try {
      const res = await api.post('/api/admin/ai/promo/send', { promoText: promoDraft });
      setPromoMsg(res.message);
    } catch (err) {
      setPromoErr(err.message);
    }
  };

  return (
    <>
      <h1 className="title">Trợ lý AI Ollama</h1>
      <ul className="breadcrumbs">
        <li><Link to="/admin/dashboard">Trang chủ</Link></li>
        <li className="divider">/</li>
        <li><a href="#ai" className="active">Trợ lý AI</a></li>
      </ul>

      <div style={{ marginBottom: '18px' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 14px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 600,
            background: status.available ? '#dcfce7' : '#fee2e2',
            color: status.available ? '#166534' : '#991b1b',
          }}
        >
          <i className={`bx ${status.available ? 'bxs-check-circle' : 'bxs-error-circle'}`}></i>
          {status.available
            ? `Ollama sẵn sàng (${status.model})`
            : `Chưa kết nối được Ollama (${status.model})`}
        </span>
      </div>

      <div className="data">
        <div className="content-data">
          <div className="head">
            <h3>1. Truy vấn dữ liệu bằng ngôn ngữ tự nhiên (Text-to-SQL)</h3>
          </div>
          <form onSubmit={handleRunSql}>
            <div className="form-group">
              <label>Câu hỏi của bạn (tiếng Việt hoặc tiếng Anh)</label>
              <textarea
                rows="3"
                placeholder="Ví dụ: Top 5 phim có doanh thu cao nhất? Hoặc có bao nhiêu hóa đơn trong hệ thống?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-submit" disabled={sqlLoading}>
              {sqlLoading ? 'Đang phân tích...' : 'Hỏi AI & Chạy SQL'}
            </button>
          </form>

          {sqlResult && (
            <div style={{ marginTop: '18px' }}>
              {sqlResult.error ? (
                <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px', borderRadius: '8px' }}>
                  {sqlResult.error}
                </div>
              ) : (
                <>
                  <div style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px', overflowX: 'auto' }}>
                    <code>{sqlResult.sql}</code>
                  </div>
                  {sqlResult.explanation && (
                    <p style={{ marginBottom: '12px', color: '#334155', fontSize: '14px' }}>
                      {sqlResult.explanation}
                    </p>
                  )}
                  <div className="table-responsive">
                    <table className="dashboard-table">
                      <thead>
                        <tr>
                          {(sqlResult.columns || []).map((col) => (
                            <th key={col}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(sqlResult.rows || []).map((row, i) => (
                          <tr key={i}>
                            {(sqlResult.columns || []).map((col) => (
                              <td key={col}>{String(row[col] ?? '')}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="content-data">
          <div className="head">
            <h3>2. Tạo bài quảng bá phim &amp; Gửi Telegram</h3>
          </div>

          {promoMsg && (
            <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px' }}>
              {promoMsg}
            </div>
          )}
          {promoErr && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px' }}>
              {promoErr}
            </div>
          )}

          <form onSubmit={handleGeneratePromo} style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label>Chọn phim để AI viết nội dung quảng bá</label>
              <select value={selectedMovieId} onChange={(e) => setSelectedMovieId(e.target.value)}>
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-submit" disabled={promoLoading}>
              {promoLoading ? 'AI đang viết...' : 'Sinh bài viết bằng Ollama'}
            </button>
          </form>

          <form onSubmit={handleSendTelegram}>
            <div className="form-group">
              <label>Nội dung gửi Telegram Bot</label>
              <textarea
                rows="6"
                placeholder="Nội dung bài quảng bá sẽ xuất hiện ở đây..."
                value={promoDraft}
                onChange={(e) => setPromoDraft(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-submit" style={{ background: '#0ea5e9' }}>
              <i className="bx bxl-telegram"></i> Gửi ngay qua Telegram
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
