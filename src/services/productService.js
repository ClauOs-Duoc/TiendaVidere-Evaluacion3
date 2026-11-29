const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:8080';

// Traduce un producto de la API al formato que usan los componentes
function adaptarProducto(p) {
    return {
        id: p.idProducto,
        name: p.nombreProducto,
        image: p.imagenUrl,
        precio: p.precio,
        stock: p.stock,
        especificaciones: p.especificaciones,
        descripcion: p.descripcion,
        advertencia: p.advertencia,
        categorias: p.categorias ?? [],
    };
}

// Traduce los datos del formulario al formato que espera la API
function aCuerpoApi(datos) {
    return {
        nombreProducto: datos.name,
        stock: datos.stock,
        precio: datos.precio,
        descripcion: datos.descripcion,
        especificaciones: datos.especificaciones,
        advertencia: datos.advertencia,
        imagenUrl: datos.image,
        categorias: datos.categoriasIds.map((id) => ({ idCategoria: id })),
    };
}

async function enviarProducto(url, metodo, datos) {
    const respuesta = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aCuerpoApi(datos)),
    });
    if (respuesta.status === 400) throw new Error('Datos inválidos. Revisa el formulario.');
    if (respuesta.status === 404) throw new Error('El producto no existe.');
    if (!respuesta.ok) throw new Error('No se pudo guardar el producto.');
    return adaptarProducto(await respuesta.json());
}

export async function obtenerProductos() {
    const respuesta = await fetch(`${API_URL}/api/v1/productos`);
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar los productos');
    const datos = await respuesta.json();
    const lista = datos._embedded?.productoList ?? [];
    return lista.map(adaptarProducto);
}

export async function obtenerProductoPorId(id) {
    const respuesta = await fetch(`${API_URL}/api/v1/productos/${id}`);
    if (respuesta.status === 404 || respuesta.status === 400) return null;
    if (!respuesta.ok) throw new Error('No se pudo cargar el producto');
    return adaptarProducto(await respuesta.json());
}

export async function obtenerCategorias() {
    const respuesta = await fetch(`${API_URL}/api/v1/categorias`);
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar las categorías');
    const datos = await respuesta.json();
    return datos._embedded?.categoriaList ?? [];
}

export function crearProducto(datos) {
    return enviarProducto(`${API_URL}/api/v1/productos`, 'POST', datos);
}

export function actualizarProducto(id, datos) {
    return enviarProducto(`${API_URL}/api/v1/productos/${id}`, 'PUT', datos);
}

export async function eliminarProducto(id) {
    const respuesta = await fetch(`${API_URL}/api/v1/productos/${id}`, { method: 'DELETE' });
    if (respuesta.status === 409) {
        throw new Error('No se puede eliminar: el producto ya está en pedidos.');
    }
    if (respuesta.status === 404) throw new Error('El producto no existe.');
    if (!respuesta.ok) throw new Error('No se pudo eliminar el producto.');
}