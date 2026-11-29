import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ProfileCard from '../../../components/organisms/ProfileCard';
import { simularApi, respuesta, listaHal, usuarioApi, COMUNA_MAIPU } from '../../helpers/apiFalsa';

const regiones = () => listaHal('regionList', [
    { idRegion: 7, nombreRegion: 'Metropolitana de Santiago' },
    { idRegion: 6, nombreRegion: 'Valparaíso' },
]);

const comunasRm = () => listaHal('comunaList', [
    { idComuna: 5, nombreComuna: 'Maipú', region: { idRegion: 7 } },
    { idComuna: 9, nombreComuna: 'Ñuñoa', region: { idRegion: 7 } },
]);

function rutasBase(usuario) {
    return {
        'GET /api/v1/usuarios/1': respuesta(usuario),
        'GET /api/v1/regiones': respuesta(regiones()),
        'GET /api/v1/comunas?regionId=7': respuesta(comunasRm()),
    };
}

describe('ProfileCard Component', () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem('sesionId', '1');
        spyOn(window, 'alert');
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('muestra nombre, correo y compras del usuario de la sesión', async () => {
        simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { compras: 3 })));
        render(<ProfileCard />);
        expect(await screen.findByText('Ana')).toBeTruthy();
        expect(screen.getByText('Correo: ana@gmail.com')).toBeTruthy();
        expect(screen.getByText('Compras realizadas: 3')).toBeTruthy();
    });

    it('muestra la comuna guardada del usuario', async () => {
        simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { comuna: COMUNA_MAIPU })));
        render(<ProfileCard />);
        expect(await screen.findByText('Comuna: Maipú, Metropolitana de Santiago')).toBeTruthy();
    });

    it('muestra "Sin definir" si el usuario no tiene comuna', async () => {
        simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com')));
        render(<ProfileCard />);
        expect(await screen.findByText('Comuna: Sin definir')).toBeTruthy();
    });

    it('cambia el nombre de usuario en la API y lo muestra', async () => {
        const llamadas = simularApi({
            ...rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com')),
            'PATCH /api/v1/usuarios/1': respuesta(usuarioApi(1, 'Ana María', 'ana@gmail.com')),
        });
        render(<ProfileCard />);
        fireEvent.change(await screen.findByLabelText('Cambiar nombre de usuario:'), { target: { value: 'Ana María' } });
        fireEvent.click(screen.getByText('Guardar nombre'));
        expect(await screen.findByText('Ana María')).toBeTruthy();
        expect(llamadas.find((l) => l.metodo === 'PATCH').cuerpo).toEqual({ nombreUsuario: 'Ana María' });
    });

    it('avisa si el nuevo nombre está vacío y no lo cambia', async () => {
        const llamadas = simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com')));
        render(<ProfileCard />);
        fireEvent.click(await screen.findByText('Guardar nombre'));
        expect(window.alert).toHaveBeenCalledWith('Ingrese un nombre de usuario válido.');
        expect(llamadas.some((l) => l.metodo === 'PATCH')).toBeFalse();
    });

    it('avisa si se intenta guardar la comuna sin elegirla', async () => {
        simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com')));
        render(<ProfileCard />);
        fireEvent.click(await screen.findByText('Guardar comuna'));
        expect(window.alert).toHaveBeenCalledWith('Seleccione la región y la comuna.');
    });

    it('elige región y comuna y las guarda en la API', async () => {
        const llamadas = simularApi({
            ...rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com')),
            'PATCH /api/v1/usuarios/1/comuna': respuesta(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { comuna: COMUNA_MAIPU })),
        });
        render(<ProfileCard />);
        await screen.findByRole('option', { name: 'Metropolitana de Santiago' });
        fireEvent.change(screen.getByLabelText('Región:'), { target: { value: '7' } });
        await screen.findByRole('option', { name: 'Maipú' });
        fireEvent.change(screen.getByLabelText('Comuna:'), { target: { value: '5' } });
        fireEvent.click(screen.getByText('Guardar comuna'));
        expect(await screen.findByText('Comuna: Maipú, Metropolitana de Santiago')).toBeTruthy();
        expect(llamadas.find((l) => l.ruta === '/api/v1/usuarios/1/comuna').cuerpo).toEqual({ comunaId: 5 });
    });
});