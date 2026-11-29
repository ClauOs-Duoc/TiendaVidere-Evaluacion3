import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RegisterForm from '../../../components/organisms/RegisterForm';
import { simularApi, respuesta, usuarioApi, esperarAlerta } from '../../helpers/apiFalsa';

function llenarFormulario(nombre, correo, clave1, clave2) {
    fireEvent.change(screen.getByLabelText('Nombre de usuario:'), { target: { value: nombre } });
    fireEvent.change(screen.getByLabelText('Correo Electrónico:'), { target: { value: correo } });
    fireEvent.change(screen.getByLabelText('Contraseña:'), { target: { value: clave1 } });
    fireEvent.change(screen.getByLabelText('Repetir contraseña:'), { target: { value: clave2 } });
}

describe('RegisterForm Component', () => {
    beforeEach(() => {
        localStorage.clear();
        spyOn(window, 'alert');
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('avisa si las contraseñas no coinciden y no llama a la API', () => {
        const llamadas = simularApi({});
        render(<MemoryRouter><RegisterForm /></MemoryRouter>);
        llenarFormulario('Ana', 'ana@gmail.com', '1234', '9999');
        fireEvent.click(screen.getByText('Continuar'));
        expect(window.alert).toHaveBeenCalledWith('Contraseñas no iguales, vuelva a intentar.');
        expect(llamadas.length).toBe(0);
    });

    it('avisa si el nombre de usuario pasa de 30 caracteres', () => {
        const llamadas = simularApi({});
        render(<MemoryRouter><RegisterForm /></MemoryRouter>);
        llenarFormulario('n'.repeat(31), 'ana@gmail.com', '1234', '1234');
        fireEvent.click(screen.getByText('Continuar'));
        expect(window.alert).toHaveBeenCalledWith('El nombre de usuario admite hasta 30 caracteres.');
        expect(llamadas.length).toBe(0);
    });

    it('envía el usuario nuevo a la API con el correo en minúsculas', async () => {
        const llamadas = simularApi({
            'POST /api/v1/usuarios': respuesta(usuarioApi(3, 'Ana', 'ana@gmail.com'), 201),
        });
        render(<MemoryRouter><RegisterForm /></MemoryRouter>);
        llenarFormulario('Ana', 'Ana@Gmail.com', '1234', '1234');
        fireEvent.click(screen.getByText('Continuar'));
        await esperarAlerta('Cuenta creada con exito.');
        expect(llamadas[0].cuerpo).toEqual({ nombreUsuario: 'Ana', correo: 'ana@gmail.com', contrasenna: '1234' });
    });

    it('no permite registrar un correo que ya existe', async () => {
        simularApi({ 'POST /api/v1/usuarios': respuesta(null, 409) });
        render(<MemoryRouter><RegisterForm /></MemoryRouter>);
        llenarFormulario('Otra Ana', 'ana@gmail.com', 'abcd', 'abcd');
        fireEvent.click(screen.getByText('Continuar'));
        await esperarAlerta('Ya existe una cuenta con ese correo.');
    });
});