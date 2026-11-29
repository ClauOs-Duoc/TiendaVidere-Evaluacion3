import React from 'react';
import { render, screen } from '@testing-library/react';
import Profile from '../../../pages/Profile';
import { simularApi, respuesta, usuarioApi } from '../../helpers/apiFalsa';

describe('Profile Page', () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem('sesionId', '1');
        simularApi({
            'GET /api/v1/usuarios/1': respuesta(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { compras: 5 })),
            'GET /api/v1/regiones': respuesta(null, 204),
        });
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('muestra el nombre del usuario de la sesión', async () => {
        render(<Profile />);
        expect(await screen.findByText('Ana')).toBeTruthy();
    });

    it('muestra el correo y las compras realizadas', async () => {
        render(<Profile />);
        expect(await screen.findByText('Correo: ana@gmail.com')).toBeTruthy();
        expect(screen.getByText('Compras realizadas: 5')).toBeTruthy();
    });

    it('usa el contenedor con la clase profile', () => {
        const { container } = render(<Profile />);
        expect(container.querySelector('.profile')).not.toBeNull();
    });
});