import React from 'react';
import { render, screen } from '@testing-library/react';
import OrderCard from '../../../components/organisms/OrderCard';

const pedido = (extra = {}) => ({
    id: 12,
    fecha: '2026-11-28T10:30:00',
    total: 300,
    direccion: 'Calle Falsa 123',
    comuna: 'Maipú, Metropolitana de Santiago',
    metodoPago: 'Monedas de oro',
    metodoEnvio: 'Dragón mensajero',
    items: [
        { id: 1, nombre: 'Poción de Maná', imagen: '/images/pocionSalud192x192.webp', cantidad: 2, precioUnitario: 100 },
        { id: 2, nombre: 'Bola Roja', imagen: undefined, cantidad: 1, precioUnitario: 100 },
    ],
    ...extra,
});

describe('OrderCard Component', () => {
    it('muestra el número de pedido y el total', () => {
        render(<OrderCard pedido={pedido()} />);
        expect(screen.getByText('Pedido #12')).toBeTruthy();
        expect(screen.getByText('Total: 300 Monedas de oro')).toBeTruthy();
    });

    it('muestra cada producto con cantidad y subtotal', () => {
        render(<OrderCard pedido={pedido()} />);
        expect(screen.getByText('2 × Poción de Maná (200 monedas)')).toBeTruthy();
        expect(screen.getByText('1 × Bola Roja (100 monedas)')).toBeTruthy();
    });

    it('muestra pago, envío, dirección y comuna', () => {
        render(<OrderCard pedido={pedido()} />);
        expect(screen.getByText('Pago: Monedas de oro')).toBeTruthy();
        expect(screen.getByText('Envío: Dragón mensajero')).toBeTruthy();
        expect(screen.getByText('Dirección: Calle Falsa 123')).toBeTruthy();
        expect(screen.getByText('Comuna: Maipú, Metropolitana de Santiago')).toBeTruthy();
    });

    it('no muestra la línea de comuna si el pedido no la tiene', () => {
        render(<OrderCard pedido={pedido({ comuna: '' })} />);
        expect(screen.queryByText(/^Comuna:/)).toBeNull();
    });

    it('solo muestra imagen para los productos que la tienen', () => {
        const { container } = render(<OrderCard pedido={pedido()} />);
        expect(container.querySelectorAll('img').length).toBe(1);
    });
});