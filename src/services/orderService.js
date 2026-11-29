const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:8080';

async function llamarApi(ruta, opciones) {
    try {
        return await fetch(`${API_URL}${ruta}`, opciones);
    } catch {
        throw new Error('No se pudo conectar con la API. Revisa que esté encendida.');
    }
}

function extraerLista(datos) {
    return Object.values(datos._embedded ?? {})[0] ?? [];
}

// Traduce un pedido de la API al formato que usan los componentes
function adaptarPedido(p) {
    return {
        id: p.idPedido,
        fecha: p.fechaPedido,
        total: p.total,
        direccion: p.direccion,
        comuna: p.comuna ? `${p.comuna.nombreComuna}, ${p.comuna.region?.nombreRegion ?? ''}` : '',
        metodoPago: p.metodoPago?.nombreMetodoPago ?? '',
        metodoEnvio: p.metodoEnvio?.nombreMetodoEnvio ?? '',
        items: (p.detalles ?? []).map((d) => ({
            id: d.idDetalle,
            nombre: d.producto?.nombreProducto ?? 'Producto',
            imagen: d.producto?.imagenUrl,
            cantidad: d.cantidad,
            precioUnitario: d.precioUnitario,
        })),
    };
}

export async function obtenerMetodosPago() {
    const respuesta = await llamarApi('/api/v1/metodos-pago');
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar los métodos de pago.');
    return extraerLista(await respuesta.json()).map((m) => ({
        id: m.idMetodoPago,
        nombre: m.nombreMetodoPago,
    }));
}

export async function obtenerMetodosEnvio() {
    const respuesta = await llamarApi('/api/v1/metodos-envio');
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar los métodos de envío.');
    return extraerLista(await respuesta.json()).map((m) => ({
        id: m.idMetodoEnvio,
        nombre: m.nombreMetodoEnvio,
    }));
}

export async function crearPedido(datos) {
    const respuesta = await llamarApi('/api/v1/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
    });
    if (respuesta.status === 400) {
        throw new Error('Datos del pedido inválidos. Revisa la dirección y el carrito.');
    }
    if (respuesta.status === 404 || respuesta.status === 409) {
        throw new Error((await respuesta.text()) || 'No se pudo registrar el pedido.');
    }
    if (!respuesta.ok) throw new Error('No se pudo registrar el pedido.');
    return adaptarPedido(await respuesta.json());
}

// Ordena pedidos de un usuario del mas nuevo al mas antiguo
export async function obtenerPedidosDeUsuario(usuarioId) {
    const respuesta = await llamarApi(`/api/v1/pedidos?usuarioId=${usuarioId}`);
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar los pedidos.');
    return extraerLista(await respuesta.json())
        .map(adaptarPedido)
        .sort((a, b) => b.id - a.id);
}