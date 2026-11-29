import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Store from '../../../pages/Store';
import { simularApi, respuesta, listaHal, productosDeEjemplo } from '../../helpers/apiFalsa';

describe('Store Page', () => {
    beforeEach(() => {
        localStorage.clear();
        spyOn(window, 'alert');
    });

    afterEach(() => {
        localStorage.clear();
    });

    function renderTienda() {
        simularApi({ 'GET /api/v1/productos': respuesta(listaHal('productoList', productosDeEjemplo())) });
        return render(<MemoryRouter><Store /></MemoryRouter>);
    }

    it('renderiza el título y muestra una carta por cada producto de la API', async () => {
        renderTienda();
        expect(screen.getByText('Tienda')).toBeTruthy();
        expect((await screen.findAllByText('Ver Producto')).length).toBe(3);
        expect(screen.getAllByText('Añadir al carrito').length).toBe(3);
    });

    it('ordena los productos por categoría', async () => {
        renderTienda();
        await screen.findAllByText('Ver Producto');
        const texto = document.body.textContent;
        // Esferas < Libros < Pociones
        expect(texto.indexOf('Bola Roja')).toBeLessThan(texto.indexOf('Libro de Hechizos'));
        expect(texto.indexOf('Libro de Hechizos')).toBeLessThan(texto.indexOf('Poción de Maná'));
    });

    it('añade una unidad al carrito desde la primera carta', async () => {
        renderTienda();
        const botones = await screen.findAllByText('Añadir al carrito');
        fireEvent.click(botones[0]); // la primera carta es la Bola Roja (id 3)
        expect(localStorage.getItem('producto3')).toBe('1');
    });

    it('avisa si la API no responde', async () => {
        simularApi({});
        render(<MemoryRouter><Store /></MemoryRouter>);
        expect(await screen.findByText(/No se pudieron cargar los productos/)).toBeTruthy();
    });
});