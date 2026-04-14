# Pasarela de Pagos Simulada - WebPay Plus (Mock)

Proyecto que simula el flujo completo de pago de **Transbank WebPay Plus** para una tienda de ropa chilena. Incluye backend en Node.js + Express con SQLite y frontend en React + Vite + Tailwind.


## Pantallas

![transbank-catalogo](docs/screenshots/transbank-catalogo.png)

![transbank-admin](docs/screenshots/transbank-admin.png)

> Este proyecto es solo una **simulacion** con fines educativos. No procesa pagos reales ni se conecta a los servicios de Transbank.

## Caracteristicas

- Catalogo de productos (tienda de ropa) con precios en CLP.
- Carrito de compras y checkout.
- Flujo mock de WebPay Plus:
  1. Crear transaccion en el comercio (obtiene `token_ws` y URL de redireccion).
  2. Formulario simulado de Transbank (tarjeta ficticia).
  3. Retorno al comercio con confirmacion y codigo de autorizacion.
- Comprobante de venta con numero de orden, monto CLP, fecha y codigo de autorizacion.
- Persistencia en SQLite (`backend/src/data/webpay.db`).
- Panel admin con filtros (estado, fecha desde/hasta, buscar orden).

## Estructura

```
02_transbank_webpay/
├── backend/          # API Express + SQLite (puerto 4000)
│   └── src/
│       ├── index.js
│       ├── routes/
│       └── db/
└── frontend/         # React + Vite + Tailwind (puerto 5173)
    └── src/
        ├── pages/
        ├── components/
        └── context/
```

## Requisitos

- Node.js 18+ y npm

## Instalacion

Instalar dependencias en backend y frontend:

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Ejecucion

En dos terminales separadas:

**Terminal 1 - Backend**
```bash
cd backend
npm run dev
```
El backend queda en `http://localhost:4000`.

**Terminal 2 - Frontend**
```bash
cd frontend
npm run dev
```
El frontend queda en `http://localhost:5173`.

## Uso

1. Ir a `http://localhost:5173` y navegar el catalogo de ropa.
2. Agregar productos al carrito y hacer click en **Pagar con WebPay**.
3. Se redirige a la pagina mock de Transbank (`/webpay-mock`).
4. Ingresar una tarjeta ficticia (ej: `4051 8856 0044 6623`, cualquier fecha futura y CVV de 3 digitos).
5. Aceptar o rechazar el pago. Se redirige al comercio mostrando el comprobante.
6. Ver el listado de ventas en `/admin` con filtros.

## Endpoints del backend

- `GET  /api/productos` - Lista productos.
- `POST /api/webpay/create` - Crea una transaccion (retorna `token` y `url`).
- `POST /api/webpay/commit` - Confirma una transaccion por `token`.
- `POST /api/webpay/reject` - Rechaza una transaccion por `token`.
- `GET  /api/transacciones` - Lista transacciones (admin) con filtros `estado`, `desde`, `hasta`, `orden`.
- `GET  /api/transacciones/:token` - Detalle de transaccion por token.

## Autor

**Hector Riquelme** ([@HectorRiquelme](https://github.com/HectorRiquelme))
