import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import LoginForm from '../../../components/organisms/LoginForm';
import { simularApi, respuesta, usuarioApi, esperarAlerta } from '../../helpers/apiFalsa';

function renderLogin() {
    return render(
        <MemoryRouter initialEntries={['/']}>
            <Routes>
                <Route path="/" element={<LoginForm />} />
                <Route path="/tienda" element={<p>Pagina de tienda</p>} />
                <Route path="/admin" element={<p>Panel de administracion</p>} />
            </Routes>
        </MemoryRouter>
    );
}

function llenarFormulario(correo, clave) {
    fireEvent.change(screen.getByLabelText('Correo Electrónico:'), { target: { value: correo } });
    fireEvent.change(screen.getByLabelText('Contraseña:'), { target: { value: clave } });
}

describe('LoginForm Component', () => {
    beforeEach(() => {
        localStorage.clear();
        spyOn(window, 'alert');
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('avisa si hay campos vacíos y no llama a la API', () => {
        const llamadas = simularApi({});
        renderLogin();
        fireEvent.click(screen.getByText('Continuar'));
        expect(window.alert).toHaveBeenCalledWith('Ingrese su correo y su contraseña.');
        expect(llamadas.length).toBe(0);
    });

    it('avisa si el correo o la contraseña son incorrectos', async () => {
        simularApi({ 'POST /api/v1/auth/login': respuesta(null, 401) });
        renderLogin();
        llenarFormulario('ana@gmail.com', 'mala');
        fireEvent.click(screen.getByText('Continuar'));
        await esperarAlerta('Correo o contraseña incorrectos.');
        expect(localStorage.getItem('sesionActiva')).toBeNull();
    });

    it('inicia sesión como cliente y navega a la tienda', async () => {
        const llamadas = simularApi({
            'POST /api/v1/auth/login': respuesta(usuarioApi(2, 'Ana', 'ana@gmail.com', 'CLIENTE')),
        });
        renderLogin();
        llenarFormulario('Ana@Gmail.com', '1234');
        fireEvent.click(screen.getByText('Continuar'));
        expect(await screen.findByText('Pagina de tienda')).toBeTruthy();
        expect(llamadas[0].cuerpo).toEqual({ correo: 'ana@gmail.com', contrasena: '1234' });
        expect(localStorage.getItem('sesionActiva')).toBe('true');
        expect(localStorage.getItem('sesionId')).toBe('2');
        expect(localStorage.getItem('esAdmin')).toBe('false');
    });

    it('inicia sesión como administrador y navega a /admin', async () => {
        simularApi({
            'POST /api/v1/auth/login': respuesta(usuarioApi(1, 'Jefe', 'jefe@tiendavidere.com', 'ADMIN')),
        });
        renderLogin();
        llenarFormulario('jefe@tiendavidere.com', 'admin');
        fireEvent.click(screen.getByText('Continuar'));
        expect(await screen.findByText('Panel de administracion')).toBeTruthy();
        expect(localStorage.getItem('esAdmin')).toBe('true');
    });

    it('avisa si la API no responde', async () => {
        simularApi({});
        renderLogin();
        llenarFormulario('ana@gmail.com', '1234');
        fireEvent.click(screen.getByText('Continuar'));
        await esperarAlerta('No se pudo conectar con la API. Revisa que esté encendida.');
        expect(localStorage.getItem('sesionActiva')).toBeNull();
    });
});