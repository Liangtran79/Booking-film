import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminLayout } from './layouts/AdminLayout';
import { ClientLayout } from './layouts/ClientLayout';
import { AdminAiPage } from './pages/admin/AdminAiPage';
import { AdminBillsPage } from './pages/admin/AdminBillsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminMoviesPage } from './pages/admin/AdminMoviesPage';
import { AdminRoomsPage } from './pages/admin/AdminRoomsPage';
import { AdminShowtimesPage } from './pages/admin/AdminShowtimesPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { HomePage } from './pages/client/HomePage';
import { LoginPage } from './pages/client/LoginPage';
import { MovieDetailPage } from './pages/client/MovieDetailPage';
import { MoviesPage } from './pages/client/MoviesPage';
import { PaymentPage } from './pages/client/PaymentPage';
import { SeatSelectionPage } from './pages/client/SeatSelectionPage';
import { VerifyEmailPage } from './pages/client/VerifyEmailPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<ClientLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/index" element={<Navigate to="/" replace />} />
            <Route path="/movies" element={<MoviesPage />} />
            <Route path="/movie/:id" element={<MovieDetailPage />} />
            <Route path="/booking/seats" element={<SeatSelectionPage />} />
            <Route path="/booking/payment" element={<PaymentPage />} />
            <Route path="/verify" element={<VerifyEmailPage />} />
          </Route>

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<Navigate to="/login?tab=register" replace />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="movies" element={<AdminMoviesPage />} />
            <Route path="rooms" element={<AdminRoomsPage />} />
            <Route path="showtimes" element={<AdminShowtimesPage />} />
            <Route path="bills" element={<AdminBillsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="ai" element={<AdminAiPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
