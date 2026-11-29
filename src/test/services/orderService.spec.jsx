import {
    obtenerMetodosPago, obtenerMetodosEnvio, crearPedido, obtenerPedidosDeUsuario,
} from '../../services/orderService';
import { simularApi, respuesta, listaHal } from '../helpers/apiFalsa';

const pedidoApi = (id, extra = {}) => ({
    idPedido: id,
    fechaPedido: '2026-11-28T10:00:00',
    total: 200,
    direccion: 'Calle Falsa 123',
    comuna: { nombreComuna: 'Maipú', region: { nombreRegion: 'Metropolitana de Santiago' } },
    metodoPago: { nombreMetodoPago: 'Monedas de oro' },
    metodoEnvio: { nombreMetodoEnvio: 'Dragón mensajero' },
    detalles: [{ idDetalle: 1, cantidad: 2, precioUnitario: 100,
        producto: { nombreProducto: 'Poción de Maná', imagenUrl: 'http://img/p.png' } }],
    ...extra,
});

const datosPedido = { usuarioId: 1, metodoPagoId: 1, metodoEnvioId: 2, comunaId: 5, direccion: 'X', items: [] };

describe('orderService', () => {
    describe('métodos de pago y envío', () => {
        it('obtenerMetodosPago traduce la lista', async () => {
            simularApi({ 'GET /api/v1/metodos-pago': respuesta(listaHal('metodoPagoList', [
                { idMetodoPago: 1, nombreMetodoPago: 'Monedas de oro' }])) });
            expect(await obtenerMetodosPago()).toEqual([{ id: 1, nombre: 'Monedas de oro' }]);
        });

        it('obtenerMetodosEnvio traduce la lista', async () => {
            simularApi({ 'GET /api/v1/metodos-envio': respuesta(listaHal('metodoEnvioList', [
                { idMetodoEnvio: 2, nombreMetodoEnvio: 'Dragón mensajero' }])) });
            expect(await obtenerMetodosEnvio()).toEqual([{ id: 2, nombre: 'Dragón mensajero' }]);
        });

        it('devuelven lista vacía con 204', async () => {
            simularApi({
                'GET /api/v1/metodos-pago': respuesta(null, 204),
                'GET /api/v1/metodos-envio': respuesta(null, 204),
            });
            expect(await obtenerMetodosPago()).toEqual([]);
            expect(await obtenerMetodosEnvio()).toEqual([]);
        });

        it('lanzan error si la API está apagada', async () => {
            simularApi({});
            await expectAsync(obtenerMetodosPago()).toBeRejectedWithError(/No se pudo conectar con la API/);
            await expectAsync(obtenerMetodosEnvio()).toBeRejectedWithError(/No se pudo conectar con la API/);
        });
    });

    describe('crearPedido', () => {
        it('envía el pedido y devuelve el pedido traducido', async () => {
            const llamadas = simularApi({ 'POST /api/v1/pedidos': respuesta(pedidoApi(10), 201) });
            const p = await crearPedido(datosPedido);
            expect(llamadas[0].cuerpo).toEqual(datosPedido);
            expect(p.id).toBe(10);
            expect(p.comuna).toBe('Maipú, Metropolitana de Santiago');
            expect(p.metodoPago).toBe('Monedas de oro');
            expect(p.items[0]).toEqual({
                id: 1, nombre: 'Poción de Maná', imagen: 'http://img/p.png', cantidad: 2, precioUnitario: 100,
            });
        });

        it('muestra el motivo que da la API si falta stock (409)', async () => {
            simularApi({ 'POST /api/v1/pedidos': respuesta('Stock insuficiente de Bola Roja (quedan 3)', 409) });
            await expectAsync(crearPedido(datosPedido)).toBeRejectedWithError('Stock insuficiente de Bola Roja (quedan 3)');
        });

        it('muestra un mensaje si los datos son inválidos (400)', async () => {
            simularApi({ 'POST /api/v1/pedidos': respuesta(null, 400) });
            await expectAsync(crearPedido(datosPedido)).toBeRejectedWithError(/Datos del pedido inválidos/);
        });

        it('usa un mensaje genérico si la API falla (500)', async () => {
            simularApi({ 'POST /api/v1/pedidos': respuesta(null, 500) });
            await expectAsync(crearPedido(datosPedido)).toBeRejectedWithError('No se pudo registrar el pedido.');
        });
    });

    describe('obtenerPedidosDeUsuario', () => {
        it('ordena los pedidos del más nuevo al más antiguo', async () => {
            simularApi({ 'GET /api/v1/pedidos?usuarioId=1': respuesta(listaHal('pedidoList', [pedidoApi(1), pedidoApi(3), pedidoApi(2)])) });
            const lista = await obtenerPedidosDeUsuario(1);
            expect(lista.map((p) => p.id)).toEqual([3, 2, 1]);
        });

        it('deja la comuna vacía si el pedido no la tiene', async () => {
            simularApi({ 'GET /api/v1/pedidos?usuarioId=1': respuesta(listaHal('pedidoList', [pedidoApi(1, { comuna: null })])) });
            expect((await obtenerPedidosDeUsuario(1))[0].comuna).toBe('');
        });

        it('devuelve lista vacía con 204', async () => {
            simularApi({ 'GET /api/v1/pedidos?usuarioId=1': respuesta(null, 204) });
            expect(await obtenerPedidosDeUsuario(1)).toEqual([]);
        });

        it('lanza error si la API falla (500)', async () => {
            simularApi({ 'GET /api/v1/pedidos?usuarioId=1': respuesta(null, 500) });
            await expectAsync(obtenerPedidosDeUsuario(1)).toBeRejectedWithError('No se pudieron cargar los pedidos.');
        });
    });
});