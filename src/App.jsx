import React from 'react';
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/organisms/Header';
import NavBar from './components/organisms/Navbar';
import AdminNavbar from './components/organisms/AdminNavbar';
import Footer from './components/organisms/Footer';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Store from './pages/Store';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Payment from './pages/Payment';
import Profile from './pages/Profile';
import UserOrders from './pages/UserOrders';
import AdminHome from './pages/AdminHome';
import AdminProducts from './pages/AdminProducts';
import AdminProductCreate from './pages/AdminProductCreate';
import AdminProductEdit from './pages/AdminProductEdit';
import AdminUsers from './pages/AdminUsers';
import AdminParametros from './pages/AdminParametros';
import NotFound from './pages/NotFound';

function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const haySesion = localStorage.getItem('sesionActiva') === 'true';
  const esAdmin = localStorage.getItem('esAdmin') === 'true';
  const enAdmin = pathname.startsWith('/admin');

  // Para que condo haya sesión iniciada sin ser admin no se puede entrar a /admin
  const sinPermiso = enAdmin && haySesion && !esAdmin;

  const cerrarSesion = () => {
    localStorage.removeItem('sesionActiva');
    localStorage.removeItem('sesionId');
    localStorage.removeItem('sesionCorreo');
    localStorage.removeItem('esAdmin');
    navigate('/');
  };

  // Sin sesión solo se ve la cabecera simple y sin barra de navegación
  let variant = 'user';
  if (pathname === '/') variant = 'guest';
  else if (pathname === '/login' || pathname === '/register' || !haySesion) variant = 'simple';

  return (
    <>
      <Header variant={variant} onLogout={cerrarSesion} />
      {variant === 'user' && !(enAdmin && esAdmin) && <NavBar />}
      {variant === 'user' && enAdmin && esAdmin && <AdminNavbar />}
      <main>
        {sinPermiso ? (
          <NotFound
            codigo="403"
            titulo="Acceso restringido"
            mensaje="Esta sección es solo para administradores."
          />
        ) : (
          <Routes>
            {/* Páginas públicas */}
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* Páginas que requieren sesión y que sin ella se mande al login */}
            <Route element={haySesion ? <Outlet /> : <Navigate to="/login" replace />}>
              <Route path="/tienda" element={<Store />} />
              <Route path="/tienda/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/pagar" element={<Payment />} />
              <Route path="/perfil" element={<Profile />} />
              <Route path="/mis-pedidos" element={<UserOrders />} />
              <Route path="/admin" element={<AdminHome />} />
              <Route path="/admin/productos" element={<AdminProducts />} />
              <Route path="/admin/productos/nuevo" element={<AdminProductCreate />} />
              <Route path="/admin/productos/:id/editar" element={<AdminProductEdit />} />
              <Route path="/admin/productos/:id" element={<ProductDetail />} />
              <Route path="/admin/usuarios" element={<AdminUsers />} />
              <Route path="/admin/usuarios/:id/pedidos" element={<UserOrders />} />
              <Route path="/admin/parametros" element={<AdminParametros />} />
            </Route>

            {/* Cualquier otra dirección: error 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;