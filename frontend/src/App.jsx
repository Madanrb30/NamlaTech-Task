import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HotelDetailPage from './pages/HotelDetailPage';
import HotelFormPage from './pages/HotelFormPage';
import HotelListPage from './pages/HotelListPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HotelListPage />} />
        <Route path="/hotels/new" element={<HotelFormPage mode="add" />} />
        <Route path="/hotels/:id/edit" element={<HotelFormPage mode="edit" />} />
        <Route path="/hotels/:id" element={<HotelDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
