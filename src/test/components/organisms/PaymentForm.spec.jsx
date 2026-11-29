import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PaymentForm from '../../../components/organisms/PaymentForm';
import { simularApi, respuesta, listaHal, usuarioApi, COMUNA_MAIPU, esperar, esperarAlerta } from '../../helpers/apiFalsa';

const pedidoCreado = () => ({
    idPedido: 10, fechaPedido: '2026-11-28T10:00:00', total: 200, direccion: 'Calle Falsa 123', detalles: [],
});

function rutasBase(usuario) {
    return {
        'GET /api/v1/metodos-pago': respuesta(listaHal('metodoPagoList', [
            { idMetodoPago: 1, nombreMetodoPago: 'Monedas de oro' }])),
        'GET /api/v1/metodos-envio': respuesta(listaHal('metodoEnvioList', [
            { idMetodoEnvio: 2, nombreMetodoEnvio: 'Dragón mensajero' }])),
        'GET /api/v1/regiones': respuesta(listaHal('regionList', [
            { idRegion: 7, nombreRegion: 'Metropolitana de Santiago' }])),
        'GET /api/v1/comunas?regionId=7': respuesta(listaHal('comunaList', [
            { idComuna: 5, nombreComuna: 'Maipú', region: { idRegion: 7 } }])),
        'GET /api/v1/usuarios/1': respuesta(usuario),
    };
}

function renderPago() {
    return render(
        <MemoryRouter initialEntries={['/pagar']}>
            <Routes>
                <Route path="/pagar" element={<PaymentForm />} />
                <Route path="/mis-pedidos" element={<p>Pagina de pedidos</p>} />
            </Routes>
        </MemoryRouter>
    );
}

function llenarTarjeta(numero, venc, cvv, clave) {
    fireEvent.change(screen.getByLabelText('Número de la Tarjeta:'), { target: { value: numero } });
    fireEvent.change(screen.getByLabelText('MM/YY de la tarjeta:'), { target: { value: venc } });
    fireEvent.change(screen.getByLabelText('CVV de la Tarjeta:'), { target: { value: cvv } });
    fireEvent.change(screen.getByLabelText('Contraseña de la Tarjeta:'), { target: { value: clave } });
}

// Llena dirección y métodos (la comuna ya viene elegida si el usuario la tiene guardada)
async function llenarEnvio() {
    await screen.findByRole('option', { name: 'Monedas de oro' });
    await screen.findByRole('option', { name: 'Dragón mensajero' });
    fireEvent.change(screen.getByLabelText('Dirección de envío:'), { target: { value: 'Calle Falsa 123' } });
    fireEvent.change(screen.getByLabelText('Método de pago:'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Método de envío:'), { target: { value: '2' } });
}

describe('PaymentForm Component', () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem('sesionId', '1');
        localStorage.setItem('producto1', '2');
        spyOn(window, 'alert');
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('avisa si hay campos vacíos', () => {
        simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com')));
        renderPago();
        fireEvent.click(screen.getByText('Proceder'));
        expect(window.alert).toHaveBeenCalledWith('No puede haber campos vacios.');
    });

    it('rechaza datos de pago incorrectos y conserva el carrito', async () => {
        const llamadas = simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { comuna: COMUNA_MAIPU })));
        renderPago();
        await llenarEnvio();
        llenarTarjeta('1111 2222 3333 4444', '12/26', '123', 'clave123');
        fireEvent.click(screen.getByText('Proceder'));
        expect(window.alert).toHaveBeenCalledWith('Datos de pago incorrectos. Intenta nuevamente.');
        expect(localStorage.getItem('producto1')).toBe('2');
        expect(llamadas.some((l) => l.metodo === 'POST')).toBeFalse();
    });

    it('precarga la comuna guardada por el usuario', async () => {
        simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { comuna: COMUNA_MAIPU })));
        renderPago();
        await screen.findByRole('option', { name: 'Maipú' });
        await esperar(() => screen.getByLabelText('Comuna:').value === '5');
        expect(screen.getByLabelText('Región:').value).toBe('7');
    });

    it('exige elegir la comuna de envío', async () => {
        simularApi(rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com')));
        renderPago();
        await llenarEnvio();
        llenarTarjeta('1234 5678 9012 3456', '12/26', '123', 'clave123');
        fireEvent.click(screen.getByText('Proceder'));
        expect(window.alert).toHaveBeenCalledWith('Seleccione la región y la comuna de envío.');
    });

    it('con datos correctos crea el pedido en la API, vacía el carrito y va a Mis pedidos', async () => {
        const llamadas = simularApi({
            ...rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { comuna: COMUNA_MAIPU })),
            'POST /api/v1/pedidos': respuesta(pedidoCreado(), 201),
        });
        renderPago();
        await llenarEnvio();
        await esperar(() => screen.getByLabelText('Comuna:').value === '5');
        llenarTarjeta('1234 5678 9012 3456', '12/26', '123', 'clave123');
        fireEvent.click(screen.getByText('Proceder'));
        expect(await screen.findByText('Pagina de pedidos')).toBeTruthy();
        expect(localStorage.getItem('producto1')).toBeNull();
        expect(llamadas.find((l) => l.metodo === 'POST').cuerpo).toEqual({
            usuarioId: 1,
            metodoPagoId: 1,
            metodoEnvioId: 2,
            comunaId: 5,
            direccion: 'Calle Falsa 123',
            items: [{ productoId: 1, cantidad: 2 }],
        });
    });

    it('muestra el motivo si la API rechaza el pedido por falta de stock y conserva el carrito', async () => {
        simularApi({
            ...rutasBase(usuarioApi(1, 'Ana', 'ana@gmail.com', 'CLIENTE', { comuna: COMUNA_MAIPU })),
            'POST /api/v1/pedidos': respuesta('Stock insuficiente de Poción de Maná (quedan 1)', 409),
        });
        renderPago();
        await llenarEnvio();
        await esperar(() => screen.getByLabelText('Comuna:').value === '5');
        llenarTarjeta('1234 5678 9012 3456', '12/26', '123', 'clave123');
        fireEvent.click(screen.getByText('Proceder'));
        await esperarAlerta('Stock insuficiente de Poción de Maná (quedan 1)');
        expect(localStorage.getItem('producto1')).toBe('2');
    });
});