import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminProducts from '../../../pages/AdminProducts';
import { simularApi, esperar, respuesta, listaHal, productosDeEjemplo } from '../../helpers/apiFalsa';

describe('AdminProducts Page', () => {
    let llamadas;

    beforeEach(() => {
        llamadas = simularApi({
            'GET /api/v1/productos': respuesta(listaHal('productoList', productosDeEjemplo())),
            'DELETE /api/v1/productos/3': respuesta(null, 204),
        });
        spyOn(window, 'alert');
    });

    it('renderiza el título y el botón para crear un producto', () => {
        render(<MemoryRouter><AdminProducts /></MemoryRouter>);
        expect(screen.getByText('Productos')).toBeTruthy();
        expect(screen.getByText('Nuevo producto')).toBeTruthy();
    });

    it('muestra una carta por cada producto con sus botones de administración', async () => {
        render(<MemoryRouter><AdminProducts /></MemoryRouter>);
        expect((await screen.findAllByText('Ver Producto')).length).toBe(3);
        expect(screen.getAllByText('Editar').length).toBe(3);
        expect(screen.getAllByText('Eliminar').length).toBe(3);
        expect(screen.getByText('Bola Roja')).toBeTruthy();
    });

    it('no muestra botones de añadir al carrito', async () => {
        render(<MemoryRouter><AdminProducts /></MemoryRouter>);
        await screen.findAllByText('Ver Producto');
        expect(screen.queryByText('Añadir al carrito')).toBeNull();
    });

    it('elimina un producto en la API cuando se confirma', async () => {
        spyOn(window, 'confirm').and.returnValue(true);
        render(<MemoryRouter><AdminProducts /></MemoryRouter>);
        const botones = await screen.findAllByText('Eliminar');
        fireEvent.click(botones[0]); // primera carta: Bola Roja (id 3)
        await esperar(() => llamadas.some((l) => l.metodo === 'DELETE' && l.ruta === '/api/v1/productos/3'));
    });

    it('no elimina nada si se cancela la confirmación', async () => {
        spyOn(window, 'confirm').and.returnValue(false);
        render(<MemoryRouter><AdminProducts /></MemoryRouter>);
        const botones = await screen.findAllByText('Eliminar');
        fireEvent.click(botones[0]);
        expect(llamadas.some((l) => l.metodo === 'DELETE')).toBeFalse();
    });
});