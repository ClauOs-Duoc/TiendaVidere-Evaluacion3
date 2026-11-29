import {
    obtenerProductos, obtenerProductoPorId, obtenerCategorias,
    crearProducto, actualizarProducto, eliminarProducto,
} from '../../services/productService';
import {
    simularApi, respuesta, listaHal, productoApi, productosDeEjemplo, CAT_POCIONES,
} from '../helpers/apiFalsa';

const datosFormulario = {
    name: 'Poción', precio: 100, stock: 5, descripcion: 'd', especificaciones: 'e',
    advertencia: 'a', image: 'http://img/p.png', categoriasIds: [1, 2],
};

describe('productService', () => {
    describe('obtenerProductos', () => {
        it('traduce los productos de la API al formato de los componentes', async () => {
            simularApi({ 'GET /api/v1/productos': respuesta(listaHal('productoList', productosDeEjemplo())) });
            const lista = await obtenerProductos();
            expect(lista.length).toBe(3);
            expect(lista[0].id).toBe(1);
            expect(lista[0].name).toBe('Poción de Maná');
            expect(lista[0].precio).toBe(100);
            expect(lista[0].categorias[0].nombreCategoria).toBe('Pociones');
        });

        it('devuelve una lista vacía si la API responde 204', async () => {
            simularApi({ 'GET /api/v1/productos': respuesta(null, 204) });
            expect(await obtenerProductos()).toEqual([]);
        });

        it('lanza un error si la API responde con fallo', async () => {
            simularApi({ 'GET /api/v1/productos': respuesta(null, 500) });
            await expectAsync(obtenerProductos()).toBeRejectedWithError('No se pudieron cargar los productos');
        });
    });

    describe('obtenerProductoPorId', () => {
        it('devuelve el producto traducido', async () => {
            simularApi({ 'GET /api/v1/productos/1': respuesta(productoApi(1, 'Poción', 100, [CAT_POCIONES])) });
            const p = await obtenerProductoPorId(1);
            expect(p.name).toBe('Poción');
            expect(p.image).toBe('/images/pocionSalud192x192.webp');
        });

        it('devuelve null si el producto no existe (404)', async () => {
            simularApi({ 'GET /api/v1/productos/99': respuesta(null, 404) });
            expect(await obtenerProductoPorId(99)).toBeNull();
        });

        it('devuelve null si el id es inválido (400)', async () => {
            simularApi({ 'GET /api/v1/productos/abc': respuesta(null, 400) });
            expect(await obtenerProductoPorId('abc')).toBeNull();
        });

        it('lanza un error si la API falla (500)', async () => {
            simularApi({ 'GET /api/v1/productos/1': respuesta(null, 500) });
            await expectAsync(obtenerProductoPorId(1)).toBeRejectedWithError('No se pudo cargar el producto');
        });
    });

    describe('obtenerCategorias', () => {
        it('devuelve la lista de categorías', async () => {
            simularApi({ 'GET /api/v1/categorias': respuesta(listaHal('categoriaList', [CAT_POCIONES])) });
            expect(await obtenerCategorias()).toEqual([CAT_POCIONES]);
        });

        it('devuelve una lista vacía con 204', async () => {
            simularApi({ 'GET /api/v1/categorias': respuesta(null, 204) });
            expect(await obtenerCategorias()).toEqual([]);
        });

        it('lanza un error si la API falla', async () => {
            simularApi({ 'GET /api/v1/categorias': respuesta(null, 500) });
            await expectAsync(obtenerCategorias()).toBeRejectedWithError('No se pudieron cargar las categorías');
        });
    });

    describe('crearProducto', () => {
        it('envía el producto con el formato de la API', async () => {
            const llamadas = simularApi({
                'POST /api/v1/productos': respuesta(productoApi(7, 'Poción', 100), 201),
            });
            const creado = await crearProducto(datosFormulario);
            expect(creado.id).toBe(7);
            expect(llamadas[0].cuerpo).toEqual({
                nombreProducto: 'Poción', stock: 5, precio: 100, descripcion: 'd', especificaciones: 'e',
                advertencia: 'a', imagenUrl: 'http://img/p.png',
                categorias: [{ idCategoria: 1 }, { idCategoria: 2 }],
            });
        });

        it('lanza error si la API rechaza los datos (400)', async () => {
            simularApi({ 'POST /api/v1/productos': respuesta(null, 400) });
            await expectAsync(crearProducto(datosFormulario)).toBeRejectedWithError('Datos inválidos. Revisa el formulario.');
        });

        it('lanza error genérico si la API falla (500)', async () => {
            simularApi({ 'POST /api/v1/productos': respuesta(null, 500) });
            await expectAsync(crearProducto(datosFormulario)).toBeRejectedWithError('No se pudo guardar el producto.');
        });
    });

    describe('actualizarProducto', () => {
        it('usa PUT sobre el id indicado', async () => {
            const llamadas = simularApi({
                'PUT /api/v1/productos/3': respuesta(productoApi(3, 'Poción', 100)),
            });
            const p = await actualizarProducto(3, datosFormulario);
            expect(p.id).toBe(3);
            expect(llamadas[0].metodo).toBe('PUT');
        });

        it('lanza error si el producto ya no existe (404)', async () => {
            simularApi({ 'PUT /api/v1/productos/3': respuesta(null, 404) });
            await expectAsync(actualizarProducto(3, datosFormulario)).toBeRejectedWithError('El producto no existe.');
        });

        it('lanza error si los datos son inválidos (400)', async () => {
            simularApi({ 'PUT /api/v1/productos/3': respuesta(null, 400) });
            await expectAsync(actualizarProducto(3, datosFormulario)).toBeRejectedWithError('Datos inválidos. Revisa el formulario.');
        });
    });

    describe('eliminarProducto', () => {
        it('elimina con DELETE y no devuelve nada', async () => {
            const llamadas = simularApi({ 'DELETE /api/v1/productos/3': respuesta(null, 204) });
            await eliminarProducto(3);
            expect(llamadas[0].metodo).toBe('DELETE');
        });

        it('explica que no se puede eliminar si está en pedidos (409)', async () => {
            simularApi({ 'DELETE /api/v1/productos/3': respuesta(null, 409) });
            await expectAsync(eliminarProducto(3))
                .toBeRejectedWithError('No se puede eliminar: el producto ya está en pedidos.');
        });

        it('avisa si el producto no existe (404)', async () => {
            simularApi({ 'DELETE /api/v1/productos/3': respuesta(null, 404) });
            await expectAsync(eliminarProducto(3)).toBeRejectedWithError('El producto no existe.');
        });
    });
});