import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import NotFound from '../../../pages/NotFound';

function renderNotFound(props = {}) {
    return render(
        <MemoryRouter initialEntries={['/error']}>
            <Routes>
                <Route path="/error" element={<NotFound {...props} />} />
                <Route path="/" element={<p>Pagina de inicio</p>} />
                <Route path="/tienda" element={<p>Pagina de tienda</p>} />
            </Routes>
        </MemoryRouter>
    );
}

describe('NotFound Page', () => {
    it('sin props muestra el 404 de página no encontrada', () => {
        renderNotFound();
        expect(screen.getByText('404')).toBeTruthy();
        expect(screen.getByText('Página no encontrada')).toBeTruthy();
        expect(screen.getByText('La dirección que escribiste no existe o fue movida.')).toBeTruthy();
    });

    it('el botón vuelve al inicio por defecto', () => {
        renderNotFound();
        fireEvent.click(screen.getByText('Volver al inicio'));
        expect(screen.getByText('Pagina de inicio')).toBeTruthy();
    });

    it('acepta código, título, mensaje y destino personalizados', () => {
        renderNotFound({
            codigo: '403', titulo: 'Acceso restringido', mensaje: 'Solo administradores.',
            rutaVolver: '/tienda', textoVolver: 'Ir a la tienda',
        });
        expect(screen.getByText('403')).toBeTruthy();
        expect(screen.getByText('Acceso restringido')).toBeTruthy();
        expect(screen.getByText('Solo administradores.')).toBeTruthy();
        fireEvent.click(screen.getByText('Ir a la tienda'));
        expect(screen.getByText('Pagina de tienda')).toBeTruthy();
    });

    it('muestra Reintentar solo si se entrega onReintentar', () => {
        const { unmount } = renderNotFound();
        expect(screen.queryByText('Reintentar')).toBeNull();
        unmount();
        const onReintentar = jasmine.createSpy('onReintentar');
        renderNotFound({ onReintentar });
        fireEvent.click(screen.getByText('Reintentar'));
        expect(onReintentar).toHaveBeenCalledTimes(1);
    });
});