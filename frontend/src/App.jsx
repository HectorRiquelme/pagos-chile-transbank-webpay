import { Routes, Route, Link } from 'react-router-dom';
import Catalogo from './pages/Catalogo.jsx';
import Checkout from './pages/Checkout.jsx';
import WebpayMock from './pages/WebpayMock.jsx';
import Retorno from './pages/Retorno.jsx';
import Admin from './pages/Admin.jsx';
import Navbar from './components/Navbar.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/webpay-mock" element={<WebpayMock />} />
          <Route path="/retorno" element={<Retorno />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
      <footer className="bg-gray-900 text-gray-400 text-center py-6 text-sm">
        <p>Tienda Austral &copy; {new Date().getFullYear()} - Demo simulada de WebPay Plus</p>
        <p className="mt-1">Desarrollado por <Link to="/admin" className="text-gray-200 hover:text-white">Hector Riquelme</Link></p>
      </footer>
    </div>
  );
}
