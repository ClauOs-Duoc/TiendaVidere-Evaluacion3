import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AdminUsers from '../../../pages/AdminUsers';
import { simularApi, respuesta, listaHal, usuarioApi } from '../../helpers/apiFalsa';

const usuarios = () => listaHal('usuarioList', [
    usuarioApi(1, 'Jefe', 'jefe@tiendavidere.com', 'ADMIN'),
    usuarioApi(2, 'Ana', 'ana@gmail.com', 'CLIENTE', { compras: 2 }),
]);

function renderUsuarios() {
    return render(
        <MemoryRouter initialEntries={['/admin/usuarios']}>
            <Routes>
                <Route path="/admin/usuarios" element={<AdminUsers />} />
                <Route path="/admin/usuarios/:id/pedidos" element={<p>Historial del usuario</p>} />
            </Routes>
        </MemoryRouter>
    );
}

describe('AdminUsers Page', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('avisa si no hay usuarios registrados', async () => {
        simularApi({ 'GET /api/v1/usuarios': respuesta(null, 204) });
        renderUsuarios();
        expect(screen.getByText('Usuarios')).toBeTruthy();
        expect(await screen.findByText('No hay usuarios registrados.')).toBeTruthy();
    });

    it('muestra una carta por cada usuario', async () => {
        simularApi({ 'GET /api/v1/usuarios': respuesta(usuarios()) });
        renderUsuarios();
        expect(await screen.findByText('Ana')).toBeTruthy();
        expect(screen.getByText('Jefe')).toBeTruthy();
        expect(screen.queryByText('No hay usuarios registrados.')).toBeNull();
    });

    it('marca con (tú) al usuario de la sesión', async () => {
        localStorage.setItem('sesionId', '1');
        simularApi({ 'GET /api/v1/usuarios': respuesta(usuarios()) });
        renderUsuarios();
        expect(await screen.findByText('Jefe (tú)')).toBeTruthy();
        expect(screen.getByText('Ana')).toBeTruthy();
    });

    it('abre el historial de compras del usuario elegido', async () => {
        simularApi({ 'GET /api/v1/usuarios': respuesta(usuarios()) });
        renderUsuarios();
        const botones = await screen.findAllByText('Ver historial de compras');
        fireEvent.click(botones[1]);
        expect(screen.getByText('Historial del usuario')).toBeTruthy();
    });

    it('muestra un mensaje si la API no responde', async () => {
        simularApi({});
        renderUsuarios();
        expect(await screen.findByText('No se pudo conectar con la API. Revisa que esté encendida.')).toBeTruthy();
    });
});