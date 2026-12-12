import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import InstallPWAButton from './components/InstallPWAButton';
import AdminPage from './pages/AdminPage';
import BookingPage from './pages/BookingPage';
import GalleryPage from './pages/GalleryPage';
import HomePage from './pages/HomePage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import ServicesPage from './pages/ServicesPage';

function AppShell() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <div className="min-h-screen max-w-md mx-auto px-4 pt-4">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/hizmetler" element={<ServicesPage />} />
        <Route path="/randevu" element={<BookingPage />} />
        <Route path="/galeri" element={<GalleryPage />} />
        <Route path="/randevularim" element={<MyAppointmentsPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
      {!isAdmin && <InstallPWAButton />}
      {!isAdmin && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
