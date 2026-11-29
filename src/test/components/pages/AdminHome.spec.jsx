import React from 'react';
import { render, screen } from '@testing-library/react';
import AdminHome from '../../../pages/AdminHome';
import { simularApi, respuesta, usuarioApi } from '../../helpers/apiFalsa';

describe('AdminHome Page', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('renderiza el título del panel', () => {
        simularApi({});
        render(<AdminHome />);
        expect(screen.getByText('Panel de administración')).toBeTruthy();
    });

    it('saluda con el nombre del administrador de la sesión', async () => {
        localStorage.setItem('sesionId', '1');
        simularApi({ 'GET /api/v1/usuarios/1': respuesta(usuarioApi(1, 'Jefe', 'jefe@tiendavidere.com', 'ADMIN')) });
        render(<AdminHome />);
        expect(await screen.findByText('Bienvenido, Jefe.')).toBeTruthy();
    });

    it('usa Administrador si no hay sesión', () => {
        simularApi({});
        render(<AdminHome />);
        expect(screen.getByText('Bienvenido, Administrador.')).toBeTruthy();
    });

    it('usa Administrador si la API no responde', async () => {
        localStorage.setItem('sesionId', '1');
        simularApi({});
        render(<AdminHome />);
        expect(await screen.findByText('Bienvenido, Administrador.')).toBeTruthy();
    });
});