import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import UserOrders from '../../../pages/UserOrders';
import { simularApi, respuesta, listaHal, usuarioApi } from '../../helpers/apiFalsa';

const pedidoApi = (id) => ({
    idPedido: id, fechaPedido: '2026-11-28T10:00:00', total: 100 * id, direccion: 'Calle ' + id,
    metodoPago: { nombreMetodoPago: 'Monedas de oro' }, metodoEnvio: { nombreMetodoEnvio: 'Dragón' },
    detalles: [],
});

function renderPedidos(ruta) {
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <Routes>
                <Route path="/mis-pedidos" element={<UserOrders />} />
                <Route path="/admin/usuarios/:id/pedidos" element={<UserOrders />} />
                <Route path="/tienda" element={<p>Pagina de tienda</p>} />
                <Route path="/admin/usuarios" element={<p>Pagina de usuarios</p>} />
            </Routes>
        </MemoryRouter>
    );
}

describe('UserOrders Page', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('pide iniciar sesión si no hay usuario', () => {
        simularApi({});
        renderPedidos('/mis-pedidos');
        expect(screen.getByText('Mis pedidos')).toBeTruthy();
        expect(screen.getByText('Inicia sesión para ver tus pedidos.')).toBeTruthy();
    });

    it('muestra los pedidos del usuario de la sesión, el más nuevo primero', async () => {
        localStorage.setItem('sesionId', '2');
        simularApi({ 'GET /api/v1/pedidos?usuarioId=2': respuesta(listaHal('pedidoList', [pedidoApi(1), pedidoApi(2)])) });
        renderPedidos('/mis-pedidos');
        expect(await screen.findByText('Pedido #2')).toBeTruthy();
        const texto = document.body.textContent;
        expect(texto.indexOf('Pedido #2')).toBeLessThan(texto.indexOf('Pedido #1'));
    });

    it('avisa si el usuario aún no tiene pedidos y ofrece ir a la tienda', async () => {
        localStorage.setItem('sesionId', '2');
        simularApi({ 'GET /api/v1/pedidos?usuarioId=2': respuesta(null, 204) });
        renderPedidos('/mis-pedidos');
        expect(await screen.findByText('Aún no has hecho pedidos.')).toBeTruthy();
        fireEvent.click(screen.getByText('Ir a la tienda'));
        expect(screen.getByText('Pagina de tienda')).toBeTruthy();
    });

    it('muestra el error si la API no responde', async () => {
        localStorage.setItem('sesionId', '2');
        simularApi({});
        renderPedidos('/mis-pedidos');
        expect(await screen.findByText('No se pudo conectar con la API. Revisa que esté encendida.')).toBeTruthy();
    });

    it('en la vista de administrador muestra el nombre del usuario y permite volver', async () => {
        simularApi({
            'GET /api/v1/usuarios/5': respuesta(usuarioApi(5, 'Ana', 'ana@gmail.com')),
            'GET /api/v1/pedidos?usuarioId=5': respuesta(listaHal('pedidoList', [pedidoApi(7)])),
        });
        renderPedidos('/admin/usuarios/5/pedidos');
        expect(await screen.findByText('Historial de compras de Ana')).toBeTruthy();
        expect(await screen.findByText('Pedido #7')).toBeTruthy();
        fireEvent.click(screen.getByText('Volver a usuarios'));
        expect(screen.getByText('Pagina de usuarios')).toBeTruthy();
    });

    it('en la vista de administrador avisa si el usuario no tiene pedidos', async () => {
        simularApi({
            'GET /api/v1/usuarios/5': respuesta(usuarioApi(5, 'Ana', 'ana@gmail.com')),
            'GET /api/v1/pedidos?usuarioId=5': respuesta(null, 204),
        });
        renderPedidos('/admin/usuarios/5/pedidos');
        expect(await screen.findByText('Este usuario aún no tiene pedidos.')).toBeTruthy();
    });

    it('muestra la pantalla 404 si el usuario no existe', async () => {
        simularApi({
            'GET /api/v1/usuarios/999': respuesta(null, 404),
            'GET /api/v1/pedidos?usuarioId=999': respuesta(null, 204),
        });
        renderPedidos('/admin/usuarios/999/pedidos');
        expect(await screen.findByText('Usuario no encontrado')).toBeTruthy();
        fireEvent.click(screen.getByText('Volver a usuarios'));
        expect(screen.getByText('Pagina de usuarios')).toBeTruthy();
    });
});