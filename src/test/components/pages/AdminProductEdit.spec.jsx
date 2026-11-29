import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AdminProductEdit from '../../../pages/AdminProductEdit';
import { simularApi, esperar, esperarAlerta, respuesta, listaHal, productoApi, CAT_POCIONES } from '../../helpers/apiFalsa';

function renderEditar(id, rutasApi) {
    const llamadas = simularApi({
        'GET /api/v1/categorias': respuesta(listaHal('categoriaList', [CAT_POCIONES])),
        ...rutasApi,
    });
    render(
        <MemoryRouter initialEntries={[`/admin/productos/${id}/editar`]}>
            <Routes>
                <Route path="/admin/productos/:id/editar" element={<AdminProductEdit />} />
                <Route path="/admin/productos" element={<p>Pagina de productos</p>} />
            </Routes>
        </MemoryRouter>
    );
    return llamadas;
}

const pocion = () => ({
    'GET /api/v1/productos/1': respuesta(productoApi(1, 'Poción de Maná', 100, [CAT_POCIONES])),
});

describe('AdminProductEdit Page', () => {
    beforeEach(() => {
        spyOn(window, 'alert');
    });

    it('muestra el formulario con los datos actuales del producto', async () => {
        renderEditar(1, pocion());
        expect(await screen.findByText('Editar producto')).toBeTruthy();
        expect(screen.getByLabelText('Nombre:').value).toBe('Poción de Maná');
        expect(screen.getByLabelText('Precio (monedas de oro):').value).toBe('100');
        expect(screen.getByLabelText('Stock:').value).toBe('10');
    });

    it('muestra la pantalla 404 si el producto no existe', async () => {
        renderEditar(999, { 'GET /api/v1/productos/999': respuesta(null, 404) });
        expect(await screen.findByText('Producto no encontrado')).toBeTruthy();
        fireEvent.click(screen.getByText('Volver a productos'));
        expect(screen.getByText('Pagina de productos')).toBeTruthy();
    });

    it('guarda los cambios con PUT y vuelve a la lista', async () => {
        const llamadas = renderEditar(1, {
            ...pocion(),
            'PUT /api/v1/productos/1': respuesta(productoApi(1, 'Poción Mayor', 100)),
        });
        fireEvent.change(await screen.findByLabelText('Nombre:'), { target: { value: 'Poción Mayor' } });
        fireEvent.click(screen.getByText('Guardar'));
        expect(await screen.findByText('Pagina de productos')).toBeTruthy();
        const put = llamadas.find((l) => l.metodo === 'PUT');
        expect(put.cuerpo.nombreProducto).toBe('Poción Mayor');
        expect(put.cuerpo.imagenUrl).toBe('/images/pocionSalud192x192.webp');
        expect(window.alert).toHaveBeenCalledWith('Producto actualizado con éxito.');
    });

    it('no guarda si el nombre queda vacío', async () => {
        const llamadas = renderEditar(1, pocion());
        fireEvent.change(await screen.findByLabelText('Nombre:'), { target: { value: '   ' } });
        fireEvent.click(screen.getByText('Guardar'));
        expect(window.alert).toHaveBeenCalledWith('El nombre es obligatorio.');
        expect(llamadas.some((l) => l.metodo === 'PUT')).toBeFalse();
    });

    it('muestra el error de la API si el producto desapareció al guardar', async () => {
        renderEditar(1, { ...pocion(), 'PUT /api/v1/productos/1': respuesta(null, 404) });
        await screen.findByText('Editar producto');
        fireEvent.click(screen.getByText('Guardar'));
        await esperarAlerta('El producto no existe.');
    });

    it('Cancelar vuelve a la lista sin guardar', async () => {
        const llamadas = renderEditar(1, pocion());
        await screen.findByText('Editar producto');
        fireEvent.click(screen.getByText('Cancelar'));
        await esperar(() => screen.queryByText('Pagina de productos') !== null);
        expect(llamadas.some((l) => l.metodo === 'PUT')).toBeFalse();
    });
});