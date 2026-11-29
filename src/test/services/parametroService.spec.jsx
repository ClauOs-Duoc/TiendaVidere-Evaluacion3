import { TIPOS, listarParametros, crearParametro, eliminarParametro } from '../../services/parametroService';
import { simularApi, respuesta, listaHal } from '../helpers/apiFalsa';

describe('parametroService', () => {
    describe('TIPOS', () => {
        it('define las cinco listas administrables', () => {
            expect(Object.keys(TIPOS)).toEqual(['categorias', 'metodosPago', 'metodosEnvio', 'regiones', 'comunas']);
        });

        it('cada lista tiene su ruta de la API', () => {
            expect(TIPOS.categorias.ruta).toBe('/api/v1/categorias');
            expect(TIPOS.metodosPago.ruta).toBe('/api/v1/metodos-pago');
            expect(TIPOS.comunas.ruta).toBe('/api/v1/comunas');
        });

        it('las comunas admiten hasta 50 caracteres y el resto 30', () => {
            expect(TIPOS.comunas.max).toBe(50);
            expect(TIPOS.categorias.max).toBe(30);
            expect(TIPOS.regiones.max).toBe(30);
        });
    });

    describe('listarParametros', () => {
        it('traduce la lista de categorías', async () => {
            simularApi({ 'GET /api/v1/categorias': respuesta(listaHal('categoriaList', [
                { idCategoria: 1, nombreCategoria: 'Pociones' }])) });
            expect(await listarParametros('categorias')).toEqual([{ id: 1, nombre: 'Pociones' }]);
        });

        it('para las comunas pide solo las de la región elegida', async () => {
            const llamadas = simularApi({ 'GET /api/v1/comunas?regionId=7': respuesta(listaHal('comunaList', [
                { idComuna: 5, nombreComuna: 'Maipú' }])) });
            expect(await listarParametros('comunas', 7)).toEqual([{ id: 5, nombre: 'Maipú' }]);
            expect(llamadas[0].ruta).toBe('/api/v1/comunas?regionId=7');
        });

        it('devuelve lista vacía con 204', async () => {
            simularApi({ 'GET /api/v1/regiones': respuesta(null, 204) });
            expect(await listarParametros('regiones')).toEqual([]);
        });

        it('lanza error si la API falla', async () => {
            simularApi({ 'GET /api/v1/regiones': respuesta(null, 500) });
            await expectAsync(listarParametros('regiones')).toBeRejectedWithError('No se pudo cargar la lista.');
        });
    });

    describe('crearParametro', () => {
        it('envía solo el nombre en las listas normales', async () => {
            const llamadas = simularApi({ 'POST /api/v1/categorias': respuesta(null, 201) });
            await crearParametro('categorias', 'Armas');
            expect(llamadas[0].cuerpo).toEqual({ nombre: 'Armas' });
        });

        it('envía también la región (como número) en las comunas', async () => {
            const llamadas = simularApi({ 'POST /api/v1/comunas': respuesta(null, 201) });
            await crearParametro('comunas', 'Maipú', '7');
            expect(llamadas[0].cuerpo).toEqual({ nombre: 'Maipú', regionId: 7 });
        });

        it('muestra el motivo si el nombre ya existe (409)', async () => {
            simularApi({ 'POST /api/v1/categorias': respuesta('Ya existe una categoría con ese nombre', 409) });
            await expectAsync(crearParametro('categorias', 'Armas')).toBeRejectedWithError('Ya existe una categoría con ese nombre');
        });

        it('avisa si el nombre es inválido (400)', async () => {
            simularApi({ 'POST /api/v1/categorias': respuesta(null, 400) });
            await expectAsync(crearParametro('categorias', '')).toBeRejectedWithError(/Nombre inválido/);
        });
    });

    describe('eliminarParametro', () => {
        it('elimina con DELETE en la ruta del tipo', async () => {
            const llamadas = simularApi({ 'DELETE /api/v1/metodos-pago/4': respuesta(null, 204) });
            await eliminarParametro('metodosPago', 4);
            expect(llamadas[0]).toEqual({ metodo: 'DELETE', ruta: '/api/v1/metodos-pago/4', cuerpo: null });
        });

        it('muestra el motivo si está en uso (409)', async () => {
            simularApi({ 'DELETE /api/v1/categorias/1': respuesta('La categoría tiene productos', 409) });
            await expectAsync(eliminarParametro('categorias', 1)).toBeRejectedWithError('La categoría tiene productos');
        });

        it('avisa si ya no existe (404)', async () => {
            simularApi({ 'DELETE /api/v1/categorias/1': respuesta(null, 404) });
            await expectAsync(eliminarParametro('categorias', 1)).toBeRejectedWithError('Ya no existe.');
        });
    });
});