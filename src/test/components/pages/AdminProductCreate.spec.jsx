import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AdminProductCreate from '../../../pages/AdminProductCreate';
import { simularApi, respuesta, listaHal, CAT_POCIONES, CAT_ESFERAS } from '../../helpers/apiFalsa';

function renderCrear() {
    const llamadas = simularApi({
        'GET /api/v1/categorias': respuesta(listaHal('categoriaList', [CAT_POCIONES, CAT_ESFERAS])),
    });
    render(
        <MemoryRouter initialEntries={['/admin/productos/nuevo']}>
            <Routes>
                <Route path="/admin/productos/nuevo" element={<AdminProductCreate />} />
                <Route path="/admin/productos" element={<p>Pagina de productos</p>} />
            </Routes>
        </MemoryRouter>
    );
    return llamadas;
}

function llenar(nombre, precio, stock) {
    fireEvent.change(screen.getByLabelText('Nombre:'), { target: { value: nombre } });
    fireEvent.change(screen.getByLabelText('Precio (monedas de oro):'), { target: { value: precio } });
    fireEvent.change(screen.getByLabelText('Stock:'), { target: { value: stock } });
}

describe('AdminProductCreate Page', () => {
    beforeEach(() => {
        spyOn(window, 'alert');
    });

    it('muestra el formulario vacío con las categorías de la API', async () => {
        renderCrear();
        expect(screen.getByText('Nuevo producto')).toBeTruthy();
        expect(screen.getByLabelText('Nombre:').value).toBe('');
        expect(await screen.findByLabelText('Pociones')).toBeTruthy();
        expect(screen.getByLabelText('Esferas')).toBeTruthy();
    });

    it('avisa si falta el nombre', async () => {
        const llamadas = renderCrear();
        await screen.findByLabelText('Pociones');
        fireEvent.click(screen.getByText('Guardar'));
        expect(window.alert).toHaveBeenCalledWith('El nombre es obligatorio.');
        expect(llamadas.some((l) => l.metodo === 'POST')).toBeFalse();
    });

    it('avisa si el precio o el stock no son enteros válidos', async () => {
        renderCrear();
        await screen.findByLabelText('Pociones');
        llenar('Poción', '-5', '3');
        fireEvent.click(screen.getByText('Guardar'));
        expect(window.alert).toHaveBeenCalledWith('El precio debe ser un número entero de 0 o más.');
        llenar('Poción', '10', '2.5');
        fireEvent.click(screen.getByText('Guardar'));
        expect(window.alert).toHaveBeenCalledWith('El stock debe ser un número entero de 0 o más.');
    });

    it('avisa si no se eligió una imagen y no crea el producto', async () => {
        const llamadas = renderCrear();
        await screen.findByLabelText('Pociones');
        llenar('Poción', '10', '3');
        fireEvent.click(screen.getByText('Guardar'));
        expect(window.alert).toHaveBeenCalledWith('Selecciona una imagen para el producto.');
        expect(llamadas.some((l) => l.metodo === 'POST')).toBeFalse();
    });

    it('avisa si el nombre pasa de 60 caracteres', async () => {
        renderCrear();
        await screen.findByLabelText('Pociones');
        llenar('n'.repeat(61), '10', '3');
        fireEvent.click(screen.getByText('Guardar'));
        expect(window.alert).toHaveBeenCalledWith('El nombre admite hasta 60 caracteres.');
    });

    it('Cancelar vuelve a la lista de productos', async () => {
        renderCrear();
        await screen.findByLabelText('Pociones');
        fireEvent.click(screen.getByText('Cancelar'));
        expect(screen.getByText('Pagina de productos')).toBeTruthy();
    });
});