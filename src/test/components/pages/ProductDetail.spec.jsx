import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProductDetail from '../../../pages/ProductDetail';
import { simularApi, respuesta, productoApi, CAT_POCIONES } from '../../helpers/apiFalsa';

function renderDetalle(ruta, rutasApi) {
    simularApi(rutasApi);
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <Routes>
                <Route path="/tienda/:id" element={<ProductDetail />} />
                <Route path="/admin/productos/:id" element={<ProductDetail />} />
                <Route path="/tienda" element={<p>Pagina de tienda</p>} />
            </Routes>
        </MemoryRouter>
    );
}

const pocion = () => ({
    'GET /api/v1/productos/1': respuesta(productoApi(1, 'Poción de Maná', 100, [CAT_POCIONES])),
});

describe('ProductDetail Page', () => {
    beforeEach(() => {
        localStorage.clear();
        spyOn(window, 'alert');
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('muestra el nombre y el precio del producto indicado en la URL', async () => {
        renderDetalle('/tienda/1', pocion());
        expect(await screen.findByText('Poción de Maná')).toBeTruthy();
        expect(screen.getByText('Precio: 100 Monedas de oro')).toBeTruthy();
    });

    it('avisa si el producto no existe y permite volver', async () => {
        renderDetalle('/tienda/999', { 'GET /api/v1/productos/999': respuesta(null, 404) });
        expect(await screen.findByText('Producto no encontrado')).toBeTruthy();
        fireEvent.click(screen.getByText('Volver'));
        expect(screen.getByText('Pagina de tienda')).toBeTruthy();
    });

    it('muestra la pantalla de error de conexión si la API no responde', async () => {
        renderDetalle('/tienda/1', {});
        expect(await screen.findByText('No pudimos conectar con el servidor')).toBeTruthy();
        expect(screen.getByText('Reintentar')).toBeTruthy();
    });

    it('al añadir desde el detalle guarda la cantidad en localStorage', async () => {
        renderDetalle('/tienda/1', pocion());
        fireEvent.change(await screen.findByLabelText('Cantidad a llevar del producto:'), { target: { value: '3' } });
        fireEvent.click(screen.getByText('AÑADIR AL CARRITO'));
        expect(localStorage.getItem('producto1')).toBe('3');
    });

    it('oculta el añadir al carrito en la vista de administrador', async () => {
        renderDetalle('/admin/productos/1', pocion());
        expect(await screen.findByText('Poción de Maná')).toBeTruthy();
        expect(screen.queryByText('AÑADIR AL CARRITO')).toBeNull();
    });
});