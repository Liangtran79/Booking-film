import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { resolveImageUrl } from '../../utils/format';

export function HomePage() {
  const [nowPlaying, setNowPlaying] = useState([]);
  const [comingSoon, setComingSoon] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/api/movies/now-playing'),
      api.get('/api/movies/coming-soon'),
    ])
      .then(([now, coming]) => {
        if (!active) return;
        setNowPlaying(now || []);
        setComingSoon(coming || []);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!window.Swiper) return;
    const homeSwiper = new window.Swiper('.home.swiper', {
      spaceBetween: 30,
      centeredSlides: true,
      autoplay: { delay: 4000, disableOnInteraction: false },
      pagination: { el: '.swiper-pagination', clickable: true },
    });

    const comingSwiper = new window.Swiper('.coming-container.swiper', {
      spaceBetween: 20,
      loop: comingSoon.length > 4,
      autoplay: { delay: 3000, disableOnInteraction: false },
      breakpoints: {
        0: { slidesPerView: 2 },
        568: { slidesPerView: 3 },
        768: { slidesPerView: 4 },
        968: { slidesPerView: 5 },
      },
    });

    return () => {
      homeSwiper?.destroy?.(true, true);
      comingSwiper?.destroy?.(true, true);
    };
  }, [comingSoon.length]);

  return (
    <>
      <section className="home swiper" id="home">
        <div className="swiper-wrapper">
          <div className="swiper-slide container">
            <img src="/img/home3.jpg" alt="Spider-Man" />
            <div className="home-text">
              <span>Marvel Universe</span>
              <h1>
                Spider-Man: <br />
                Far from Home
              </h1>
              <Link to="/movies" className="btn">
                Book Now
              </Link>
              <a
                href="https://youtu.be/JfVOs4VSpmA?si=7Hx_MQHuAztXA5g1"
                target="_blank"
                rel="noreferrer"
                className="play"
              >
                <i className="bx bx-play"></i>
              </a>
            </div>
          </div>

          <div className="swiper-slide container">
            <img src="/img/home2.jpg" alt="Avengers" />
            <div className="home-text">
              <span>Marvel Universe</span>
              <h1>
                Avengers: <br /> Infinity War
              </h1>
              <Link to="/movies" className="btn">
                Book Now
              </Link>
              <a href="#movies" className="play">
                <i className="bx bx-play"></i>
              </a>
            </div>
          </div>

          <div className="swiper-slide container">
            <img src="/img/txx.jpg" alt="Cinema Banner" />
            <div className="home-text" />
          </div>
        </div>
        <div className="swiper-pagination"></div>
      </section>

      <section className="movies" id="movies">
        <h2 className="heading">Phim Đang Chiếu</h2>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#ccc', padding: '24px' }}>
            Đang tải danh sách phim...
          </p>
        ) : (
          <div className="movies-container">
            {nowPlaying.map((movie) => (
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

      <section className="coming" id="coming">
        <h2 className="heading">Phim Sắp Chiếu</h2>
        <div className="coming-container swiper">
          <div className="swiper-wrapper">
            {comingSoon.map((movie) => (
              <div className="swiper-slide box" key={movie.id}>
                <div className="box-img">
                  <Link to={`/movie/${movie.id}`}>
                    <img src={resolveImageUrl(movie.image)} alt={movie.title} />
                  </Link>
                </div>
                <h3>{movie.title}</h3>
                <span>
                  120 min | <span>{movie.category?.name || 'Sắp chiếu'}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
