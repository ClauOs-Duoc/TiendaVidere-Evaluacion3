import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import UserCard from '../../../components/organisms/UserCard';

describe('UserCard Component', () => {
    const cliente = { id: 2, nombreUsuario: 'Ana', correo: 'ana@gmail.com', esAdmin: false, compras: 4 };

    it('muestra nombre, correo y compras del usuario', () => {
        render(<UserCard usuario={cliente} esActual={false} />);
        expect(screen.getByText('Ana')).toBeTruthy();
        expect(screen.getByText('ana@gmail.com')).toBeTruthy();
        expect(screen.getByText('Compras: 4')).toBeTruthy();
    });

    it('marca con (tú) al usuario de la sesión actual', () => {
        render(<UserCard usuario={cliente} esActual={true} />);
        expect(screen.getByText('Ana (tú)')).toBeTruthy();
    });

    it('muestra el rol según el usuario', () => {
        const admin = { id: 1, nombreUsuario: 'Jefe', correo: 'jefe@tiendavidere.com', esAdmin: true, compras: 0 };
        const { rerender } = render(<UserCard usuario={cliente} esActual={false} />);
        expect(screen.getByText('Rol: Cliente')).toBeTruthy();
        rerender(<UserCard usuario={admin} esActual={false} />);
        expect(screen.getByText('Rol: Administrador')).toBeTruthy();
    });

    it('muestra el botón de historial solo si se entrega onVerPedidos', () => {
        const { rerender } = render(<UserCard usuario={cliente} esActual={false} />);
        expect(screen.queryByText('Ver historial de compras')).toBeNull();
        rerender(<UserCard usuario={cliente} esActual={false} onVerPedidos={() => {}} />);
        expect(screen.getByText('Ver historial de compras')).toBeTruthy();
    });

    it('avisa con el usuario correcto al pulsar el botón de historial', () => {
        const onVerPedidos = jasmine.createSpy('onVerPedidos');
        render(<UserCard usuario={cliente} esActual={false} onVerPedidos={onVerPedidos} />);
        fireEvent.click(screen.getByText('Ver historial de compras'));
        expect(onVerPedidos).toHaveBeenCalledWith(cliente);
    });
});