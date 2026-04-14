import { createContext, useContext, useState, useEffect } from 'react';

const CarritoContext = createContext(null);

const STORAGE_KEY = 'tienda_austral_carrito';

export function CarritoProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const agregar = (producto) => {
    setItems(prev => {
      const existente = prev.find(i => i.id === producto.id);
      if (existente) {
        return prev.map(i => i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i);
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  const quitar = (id) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const cambiarCantidad = (id, cantidad) => {
    if (cantidad <= 0) return quitar(id);
    setItems(prev => prev.map(i => i.id === id ? { ...i, cantidad } : i));
  };

  const limpiar = () => setItems([]);

  const total = items.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
  const cantidadTotal = items.reduce((sum, i) => sum + i.cantidad, 0);

  return (
    <CarritoContext.Provider value={{ items, agregar, quitar, cambiarCantidad, limpiar, total, cantidadTotal }}>
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const ctx = useContext(CarritoContext);
  if (!ctx) throw new Error('useCarrito debe usarse dentro de CarritoProvider');
  return ctx;
}
