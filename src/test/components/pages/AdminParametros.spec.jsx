import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AdminParametros from '../../../pages/AdminParametros';
import { simularApi, esperar, esperarAlerta, respuesta, listaHal } from '../../helpers/apiFalsa';

const categorias = () => listaHal('categoriaList', [
    { idCategoria: 1, nombreCategoria: 'Pociones' },
    { idCategoria: 2, nombreCategoria: 'Esferas' },
]);
const regiones = () => listaHal('regionList', [
    { idRegion: 7, nombreRegion: 'Metropolitana de Santiago' },
    { idRegion: 6, nombreRegion: 'Valparaíso' },
]);

function rutasBase(extra = {}) {
    return {
        'GET /api/v1/categorias': respuesta(categorias()),
        'GET /api/v1/regiones': respuesta(regiones()),
        'GET /api/v1/comunas?regionId=7': respuesta(listaHal('comunaList', [
            { idComuna: 5, nombreComuna: 'Maipú' }])),
        ...extra,
    };
}

describe('AdminParametros Page', () => {
    beforeEach(() => {
        spyOn(window, 'alert');
    });

    it('muestra la lista de categorías con su contador', async () => {
        simularApi(rutasBase());
        render(<AdminParametros />);
        expect(screen.getByText('Parámetros')).toBeTruthy();
        expect(await screen.findByText('Pociones')).toBeTruthy();
        expect(screen.getByText('Esferas')).toBeTruthy();
        expect(screen.getByText('Categorías (2)')).toBeTruthy();
    });

    it('cambia de lista con el selector', async () => {
        simularApi(rutasBase());
        render(<AdminParametros />);
        await screen.findByText('Pociones');
        fireEvent.change(screen.getByLabelText('Lista a administrar:'), { target: { value: 'regiones' } });
        expect(await screen.findByText('Valparaíso')).toBeTruthy();
        expect(screen.getByText('Regiones (2)')).toBeTruthy();
    });

    it('en las comunas muestra el selector de región y solo sus comunas', async () => {
        simularApi(rutasBase());
        render(<AdminParametros />);
        await screen.findByText('Pociones');
        fireEvent.change(screen.getByLabelText('Lista a administrar:'), { target: { value: 'comunas' } });
        expect(await screen.findByText('Maipú')).toBeTruthy();
        expect(screen.getByLabelText('Región:')).toBeTruthy();
        expect(screen.getByText('Comunas (1)')).toBeTruthy();
    });

    it('avisa si se intenta agregar sin nombre', async () => {
        const llamadas = simularApi(rutasBase());
        render(<AdminParametros />);
        await screen.findByText('Pociones');
        fireEvent.click(screen.getByText('Agregar'));
        expect(window.alert).toHaveBeenCalledWith('Ingrese un nombre.');
        expect(llamadas.some((l) => l.metodo === 'POST')).toBeFalse();
    });

    it('agrega un elemento nuevo en la API', async () => {
        const llamadas = simularApi(rutasBase({ 'POST /api/v1/categorias': respuesta(null, 201) }));
        render(<AdminParametros />);
        await screen.findByText('Pociones');
        fireEvent.change(screen.getByLabelText('Nueva categoría:'), { target: { value: 'Armas' } });
        fireEvent.click(screen.getByText('Agregar'));
        await esperar(() => llamadas.some((l) => l.metodo === 'POST'));
        expect(llamadas.find((l) => l.metodo === 'POST').cuerpo).toEqual({ nombre: 'Armas' });
    });

    it('muestra el motivo si el nombre ya existe', async () => {
        simularApi(rutasBase({ 'POST /api/v1/categorias': respuesta('Ya existe una categoría con ese nombre', 409) }));
        render(<AdminParametros />);
        await screen.findByText('Pociones');
        fireEvent.change(screen.getByLabelText('Nueva categoría:'), { target: { value: 'Pociones' } });
        fireEvent.click(screen.getByText('Agregar'));
        await esperarAlerta('Ya existe una categoría con ese nombre');
    });

    it('elimina un elemento cuando se confirma', async () => {
        spyOn(window, 'confirm').and.returnValue(true);
        const llamadas = simularApi(rutasBase({ 'DELETE /api/v1/categorias/1': respuesta(null, 204) }));
        render(<AdminParametros />);
        const botones = await screen.findAllByText('Eliminar');
        fireEvent.click(botones[0]);
        await esperar(() => llamadas.some((l) => l.metodo === 'DELETE' && l.ruta === '/api/v1/categorias/1'));
    });

    it('no elimina si se cancela, y muestra el motivo si el elemento está en uso', async () => {
        const confirmar = spyOn(window, 'confirm').and.returnValue(false);
        const llamadas = simularApi(rutasBase({
            'DELETE /api/v1/categorias/1': respuesta('La categoría tiene productos', 409),
        }));
        render(<AdminParametros />);
        const botones = await screen.findAllByText('Eliminar');
        fireEvent.click(botones[0]);
        expect(llamadas.some((l) => l.metodo === 'DELETE')).toBeFalse();
        confirmar.and.returnValue(true);
        fireEvent.click(botones[0]);
        await esperarAlerta('La categoría tiene productos');
    });
});