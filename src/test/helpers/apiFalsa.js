import { waitFor } from '@testing-library/react';

// API simulada para las pruebas

// Espera hasta que la condición se cumpla
export function esperar(condicion) {
    return waitFor(() => {
        if (!condicion()) throw new Error('La condición todavía no se cumple');
    });
}

// Espera a que la página haya mostrado una alerta con ese mensaje
export function esperarAlerta(mensaje) {
    return esperar(() => window.alert.calls.allArgs().some((args) => args[0] === mensaje));
}

// Crea una respuesta como las que devuelve fetch
export function respuesta(cuerpo, estado = 200) {
    const texto = typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo ?? '');
    return Promise.resolve({
        ok: estado >= 200 && estado < 300,
        status: estado,
        json: () => Promise.resolve(cuerpo),
        text: () => Promise.resolve(texto),
    });
}

// Reemplaza fetch. "rutas" dice qué responder a cada llamada, por ejemplo
//   { 'GET /api/v1/productos': respuesta(listaHal('productoList', [...])) }
// Una llamada que no esté en la lista falla como si la API estuviera apagada.
// Devuelve la lista de llamadas hechas, para comprobarlas en las pruebas.
export function simularApi(rutas = {}) {
    const llamadas = [];
    spyOn(window, 'fetch').and.callFake((url, opciones = {}) => {
        const metodo = (opciones.method || 'GET').toUpperCase();
        const ruta = String(url).replace('http://localhost:8080', '');
        llamadas.push({ metodo, ruta, cuerpo: opciones.body ? JSON.parse(opciones.body) : null });
        const manejador = rutas[`${metodo} ${ruta}`];
        if (!manejador) return Promise.reject(new TypeError('Failed to fetch'));
        return typeof manejador === 'function' ? manejador(opciones) : manejador;
    });
    return llamadas;
}

// Datos de ejemplo con el mismo formato que devuelve la API

export function listaHal(clave, lista) {
    return { _embedded: { [clave]: lista } };
}

export function productoApi(id, nombre, precio, categorias = [], extra = {}) {
    return {
        idProducto: id,
        nombreProducto: nombre,
        stock: 10,
        precio,
        descripcion: 'Descripción de ' + nombre,
        especificaciones: 'Especificaciones de ' + nombre,
        advertencia: 'Advertencia de ' + nombre,
        imagenUrl: '/images/pocionSalud192x192.webp',
        categorias,
        ...extra,
    };
}

export const CAT_POCIONES = { idCategoria: 1, nombreCategoria: 'Pociones' };
export const CAT_ESFERAS = { idCategoria: 2, nombreCategoria: 'Esferas' };
export const CAT_LIBROS = { idCategoria: 4, nombreCategoria: 'Libros' };

export function productosDeEjemplo() {
    return [
        productoApi(1, 'Poción de Maná', 100, [CAT_POCIONES]),
        productoApi(2, 'Libro de Hechizos', 500, [CAT_LIBROS]),
        productoApi(3, 'Bola Roja', 250, [CAT_ESFERAS]),
    ];
}

export function usuarioApi(id, nombre, correo, rol = 'CLIENTE', extra = {}) {
    return {
        idUsuario: id,
        nombreUsuario: nombre,
        correo,
        rol: { idRol: rol === 'ADMIN' ? 1 : 2, nombreRol: rol },
        compras: 0,
        comuna: null,
        ...extra,
    };
}

export const COMUNA_MAIPU = {
    idComuna: 5,
    nombreComuna: 'Maipú',
    region: { idRegion: 7, nombreRegion: 'Metropolitana de Santiago' },
};