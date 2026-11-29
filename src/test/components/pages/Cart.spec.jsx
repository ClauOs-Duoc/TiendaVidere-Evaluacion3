import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Cart from '../../../pages/Cart';
import { simularApi, respuesta, listaHal, productosDeEjemplo } from '../../helpers/apiFalsa';

function renderCart() {
    simularApi({ 'GET /api/v1/productos': respuesta(listaHal('productoList', productosDeEjemplo())) });
    return render(
        <MemoryRouter initialEntries={['/cart']}>
            <Routes>
                <Route path="/cart" element={<Cart />} />
                <Route path="/tienda" element={<p>Pagina de tienda</p>} />
                <Route path="/pagar" element={<p>Pagina de pago</p>} />
            </Routes>
        </MemoryRouter>
    );
}

describe('Cart Page', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('muestra el mensaje de carrito vacío y vuelve a la tienda', async () => {
        renderCart();
        expect(await screen.findByText('Tu carrito está vacío.')).toBeTruthy();
        fireEvent.click(screen.getByText('Ir a la tienda'));
        expect(screen.getByText('Pagina de tienda')).toBeTruthy();
    });

    it('muestra solo los productos con cantidad mayor a 0 y calcula el total', async () => {
        localStorage.setItem('producto1', '2'); // 2 × 100
        localStorage.setItem('producto2', '1'); // 1 × 500
        renderCart();
        expect(await screen.findByText('Poción de Maná')).toBeTruthy();
        expect(screen.getByText('Libro de Hechizos')).toBeTruthy();
        expect(screen.queryByText('Bola Roja')).toBeNull();
        expect(screen.getByText('Total: 700 Monedas de oro')).toBeTruthy();
    });

    it('quita un producto del carrito y de localStorage', async () => {
        localStorage.setItem('producto1', '3');
        renderCart();
        fireEvent.click(await screen.findByText('Remover Productos'));
        expect(localStorage.getItem('producto1')).toBeNull();
        expect(screen.getByText('Tu carrito está vacío.')).toBeTruthy();
    });

    it('vacía todo el carrito con Vaciar Carrito', async () => {
        localStorage.setItem('producto1', '1');
        localStorage.setItem('producto2', '4');
        renderCart();
        fireEvent.click(await screen.findByText('Vaciar Carrito'));
        expect(localStorage.getItem('producto1')).toBeNull();
        expect(localStorage.getItem('producto2')).toBeNull();
        expect(screen.getByText('Tu carrito está vacío.')).toBeTruthy();
    });
});