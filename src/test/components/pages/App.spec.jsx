import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../../App';
import { simularApi, respuesta, listaHal, productosDeEjemplo } from '../../helpers/apiFalsa';

function renderApp(ruta) {
    return render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

function iniciarSesion(esAdmin) {
    localStorage.setItem('sesionActiva', 'true');
    localStorage.setItem('sesionId', '1');
    localStorage.setItem('esAdmin', esAdmin ? 'true' : 'false');
}

describe('App (rutas y errores)', () => {
    beforeEach(() => {
        localStorage.clear();
        simularApi({
            'GET /api/v1/productos': respuesta(listaHal('productoList', productosDeEjemplo())),
            'GET /api/v1/productos/9999': respuesta(null, 404),
            'GET /api/v1/usuarios/1': respuesta(null, 404),
        });
        spyOn(window, 'alert');
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('una dirección inexistente muestra la pantalla 404', () => {
        renderApp('/abc');
        expect(screen.getByText('404')).toBeTruthy();
        expect(screen.getByText('Página no encontrada')).toBeTruthy();
    });

    it('también muestra el 404 con sesión iniciada', () => {
        iniciarSesion(false);
        renderApp('/una/ruta/falsa');
        expect(screen.getByText('Página no encontrada')).toBeTruthy();
    });

    it('el botón del 404 lleva al inicio', () => {
        renderApp('/abc');
        fireEvent.click(screen.getByText('Volver al inicio'));
        expect(screen.queryByText('Página no encontrada')).toBeNull();
    });

    it('sin sesión, una página privada redirige al login', () => {
        renderApp('/tienda');
        expect(screen.queryByText('Tienda')).toBeNull();
        expect(screen.getByLabelText('Correo Electrónico:')).toBeTruthy();
    });

    it('sin sesión, /admin también redirige al login', () => {
        renderApp('/admin/productos');
        expect(screen.getByLabelText('Correo Electrónico:')).toBeTruthy();
    });

    it('con sesión de cliente, /admin muestra el 403', () => {
        iniciarSesion(false);
        renderApp('/admin');
        expect(screen.getByText('403')).toBeTruthy();
        expect(screen.getByText('Acceso restringido')).toBeTruthy();
        expect(screen.queryByText('Panel de administración')).toBeNull();
    });

    it('con sesión de administrador, /admin muestra el panel', () => {
        iniciarSesion(true);
        renderApp('/admin');
        expect(screen.getByText('Panel de administración')).toBeTruthy();
        expect(screen.queryByText('403')).toBeNull();
    });

    it('con sesión, /tienda muestra la tienda', async () => {
        iniciarSesion(false);
        renderApp('/tienda');
        expect((await screen.findAllByText('Ver Producto')).length).toBe(3);
    });

    it('un producto inexistente muestra "Producto no encontrado"', async () => {
        iniciarSesion(false);
        renderApp('/tienda/9999');
        expect(await screen.findByText('Producto no encontrado')).toBeTruthy();
    });
});