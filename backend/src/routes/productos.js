const express = require('express');
const router = express.Router();

// Catalogo de ejemplo - tienda de ropa chilena. Precios en CLP.
const productos = [
  {
    id: 1,
    nombre: 'Polera Basica Algodon',
    descripcion: 'Polera unisex 100% algodon, disponible en varios colores.',
    precio: 12990,
    categoria: 'Poleras',
    imagen: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'
  },
  {
    id: 2,
    nombre: 'Jeans Slim Fit Azul',
    descripcion: 'Jeans slim fit azul oscuro, corte moderno.',
    precio: 29990,
    categoria: 'Pantalones',
    imagen: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'
  },
  {
    id: 3,
    nombre: 'Polerón con Capucha Gris',
    descripcion: 'Poleron abrigado con capucha, ideal para invierno chileno.',
    precio: 24990,
    categoria: 'Polerones',
    imagen: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400'
  },
  {
    id: 4,
    nombre: 'Chaqueta Parka Impermeable',
    descripcion: 'Chaqueta parka impermeable para lluvia del sur de Chile.',
    precio: 59990,
    categoria: 'Chaquetas',
    imagen: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400'
  },
  {
    id: 5,
    nombre: 'Zapatillas Urbanas Blancas',
    descripcion: 'Zapatillas urbanas blancas unisex, suela reforzada.',
    precio: 39990,
    categoria: 'Calzado',
    imagen: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400'
  },
  {
    id: 6,
    nombre: 'Camisa Formal Lino',
    descripcion: 'Camisa formal de lino, manga larga, calce regular.',
    precio: 22990,
    categoria: 'Camisas',
    imagen: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400'
  },
  {
    id: 7,
    nombre: 'Vestido Verano Floreado',
    descripcion: 'Vestido liviano de verano con estampado floreado.',
    precio: 27990,
    categoria: 'Vestidos',
    imagen: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400'
  },
  {
    id: 8,
    nombre: 'Gorro de Lana Chilote',
    descripcion: 'Gorro de lana tejido a mano estilo chilote.',
    precio: 8990,
    categoria: 'Accesorios',
    imagen: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=400'
  }
];

router.get('/', (req, res) => {
  res.json(productos);
});

router.get('/:id', (req, res) => {
  const producto = productos.find(p => p.id === parseInt(req.params.id, 10));
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(producto);
});

module.exports = router;
