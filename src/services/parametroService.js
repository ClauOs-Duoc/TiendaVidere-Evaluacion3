// Dirección de la API
const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:8080';

// Cada lista que el admin puede administrar
export const TIPOS = {
    categorias: { titulo: 'Categorías', singular: 'categoría', ruta: '/api/v1/categorias',
        campoId: 'idCategoria', campoNombre: 'nombreCategoria', max: 30 },
    metodosPago: { titulo: 'Métodos de pago', singular: 'método de pago', ruta: '/api/v1/metodos-pago',
        campoId: 'idMetodoPago', campoNombre: 'nombreMetodoPago', max: 30 },
    metodosEnvio: { titulo: 'Métodos de envío', singular: 'método de envío', ruta: '/api/v1/metodos-envio',
        campoId: 'idMetodoEnvio', campoNombre: 'nombreMetodoEnvio', max: 30 },
    regiones: { titulo: 'Regiones', singular: 'región', ruta: '/api/v1/regiones',
        campoId: 'idRegion', campoNombre: 'nombreRegion', max: 30 },
    comunas: { titulo: 'Comunas', singular: 'comuna', ruta: '/api/v1/comunas',
        campoId: 'idComuna', campoNombre: 'nombreComuna', max: 50 },
};

async function llamarApi(ruta, opciones) {
    try {
        return await fetch(`${API_URL}${ruta}`, opciones);
    } catch {
        throw new Error('No se pudo conectar con la API. Revisa que esté encendida.');
    }
}

// Lista los elementos de un tipo, para las comunas hay que indicar la region.
export async function listarParametros(tipo, regionId) {
    const config = TIPOS[tipo];
    const ruta = tipo === 'comunas' ? `${config.ruta}?regionId=${regionId}` : config.ruta;
    const respuesta = await llamarApi(ruta);
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudo cargar la lista.');
    const datos = await respuesta.json();
    return (Object.values(datos._embedded ?? {})[0] ?? []).map((x) => ({
        id: x[config.campoId],
        nombre: x[config.campoNombre],
    }));
}

export async function crearParametro(tipo, nombre, regionId) {
    const config = TIPOS[tipo];
    const cuerpo = tipo === 'comunas' ? { nombre, regionId: Number(regionId) } : { nombre };
    const respuesta = await llamarApi(config.ruta, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpo),
    });
    if (respuesta.status === 400) throw new Error('Nombre inválido. No puede estar vacío ni ser muy largo.');
    if (respuesta.status === 404 || respuesta.status === 409) {
        throw new Error((await respuesta.text()) || 'No se pudo crear.');
    }
    if (!respuesta.ok) throw new Error('No se pudo crear.');
}

export async function eliminarParametro(tipo, id) {
    const respuesta = await llamarApi(`${TIPOS[tipo].ruta}/${id}`, { method: 'DELETE' });
    if (respuesta.status === 404) throw new Error('Ya no existe.');
    if (respuesta.status === 409) {
        throw new Error((await respuesta.text()) || 'No se puede eliminar porque está en uso.');
    }
    if (!respuesta.ok) throw new Error('No se pudo eliminar.');
}