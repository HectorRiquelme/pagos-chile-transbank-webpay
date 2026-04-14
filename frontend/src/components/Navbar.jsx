import { Link, NavLink } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext.jsx';

export default function Navbar() {
  const { cantidadTotal } = useCarrito();

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition ${
      isActive ? 'bg-white/20 text-white' : 'text-gray-200 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <nav className="bg-gradient-to-r from-gray-900 to-gray-800 shadow-lg">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-white text-xl font-bold tracking-wide">
            <span className="text-red-500">Tienda</span> Austral
          </Link>
          <div className="flex items-center space-x-2">
            <NavLink to="/" end className={linkClass}>Catalogo</NavLink>
            <NavLink to="/checkout" className={linkClass}>
              Carrito {cantidadTotal > 0 && (
                <span className="ml-1 bg-red-600 text-white rounded-full px-2 py-0.5 text-xs">{cantidadTotal}</span>
              )}
            </NavLink>
            <NavLink to="/admin" className={linkClass}>Admin</NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
