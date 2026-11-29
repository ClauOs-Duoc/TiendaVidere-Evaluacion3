// si existe una variable VITE_API_URL
// usa esa dirección. Si no existe, sigue usando localhost:8080. 
// Así todo funciona igual y lo dejo listo para poder
// Meter la Api a la nubee en un futuro
const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:8080';

const CABECERA_JSON = { 'Content-Type': 'application/json' };

// Hace la llamada y si la API está apagada da un mensaje
async function llamarApi(ruta, opciones) {
    try {
        return await fetch(`${API_URL}${ruta}`, opciones);
    } catch {
        throw new Error('No se pudo conectar con la API. Revisa que esté encendida.');
    }
}

// Traduce un usuario de la API al formato que usan los componentes
function adaptarUsuario(u) {
    return {
        id: u.idUsuario,
        nombreUsuario: u.nombreUsuario,
        correo: u.correo,
        esAdmin: u.rol?.nombreRol === 'ADMIN',
        comuna: u.comuna
            ? {
                id: u.comuna.idComuna,
                nombre: u.comuna.nombreComuna,
                regionId: u.comuna.region?.idRegion,
                regionNombre: u.comuna.region?.nombreRegion,
            }
            : null,
        compras: u.compras ?? 0,
    };
}

export async function registrarUsuario({ nombreUsuario, correo, contrasena }) {
    const respuesta = await llamarApi('/api/v1/usuarios', {
        method: 'POST',
        headers: CABECERA_JSON,
        body: JSON.stringify({ nombreUsuario, correo, contrasenna: contrasena }),
    });
    if (respuesta.status === 409) throw new Error('Ya existe una cuenta con ese correo.');
    if (respuesta.status === 400) {
        throw new Error('Datos inválidos. Revisa que el nombre no pase de 30 caracteres y que el correo sea válido.');
    }
    if (!respuesta.ok) throw new Error('No se pudo crear la cuenta.');
    return adaptarUsuario(await respuesta.json());
}

// Devuelve el usuario si las credenciales son correctas o null si no lo son
export async function iniciarSesion(correo, contrasena) {
    const respuesta = await llamarApi('/api/v1/auth/login', {
        method: 'POST',
        headers: CABECERA_JSON,
        body: JSON.stringify({ correo, contrasena }),
    });
    if (respuesta.status === 401) return null;
    if (!respuesta.ok) throw new Error('No se pudo iniciar sesión.');
    return adaptarUsuario(await respuesta.json());
}

export async function obtenerUsuarios() {
    const respuesta = await llamarApi('/api/v1/usuarios');
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar los usuarios.');
    const datos = await respuesta.json();
    return (datos._embedded?.usuarioList ?? []).map(adaptarUsuario);
}

export async function obtenerUsuarioPorId(id) {
    const respuesta = await llamarApi(`/api/v1/usuarios/${id}`);
    if (respuesta.status === 404 || respuesta.status === 400) return null;
    if (!respuesta.ok) throw new Error('No se pudo cargar el usuario.');
    return adaptarUsuario(await respuesta.json());
}

export async function cambiarNombreUsuario(id, nombreUsuario) {
    const respuesta = await llamarApi(`/api/v1/usuarios/${id}`, {
        method: 'PATCH',
        headers: CABECERA_JSON,
        body: JSON.stringify({ nombreUsuario }),
    });
    if (respuesta.status === 400) throw new Error('El nombre no puede estar vacío ni pasar de 30 caracteres.');
    if (respuesta.status === 404) throw new Error('El usuario no existe.');
    if (!respuesta.ok) throw new Error('No se pudo cambiar el nombre.');
    return adaptarUsuario(await respuesta.json());
}

export async function obtenerRegiones() {
    const respuesta = await llamarApi('/api/v1/regiones');
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar las regiones.');
    const datos = await respuesta.json();
    return (Object.values(datos._embedded ?? {})[0] ?? []).map((r) => ({
        id: r.idRegion,
        nombre: r.nombreRegion,
    }));
}

export async function obtenerComunas(regionId) {
    const respuesta = await llamarApi(`/api/v1/comunas?regionId=${regionId}`);
    if (respuesta.status === 204) return [];
    if (!respuesta.ok) throw new Error('No se pudieron cargar las comunas.');
    const datos = await respuesta.json();
    return (Object.values(datos._embedded ?? {})[0] ?? []).map((c) => ({
        id: c.idComuna,
        nombre: c.nombreComuna,
    }));
}

export async function cambiarComunaUsuario(id, comunaId) {
    const respuesta = await llamarApi(`/api/v1/usuarios/${id}/comuna`, {
        method: 'PATCH',
        headers: CABECERA_JSON,
        body: JSON.stringify({ comunaId }),
    });
    if (respuesta.status === 404) throw new Error('El usuario o la comuna no existe.');
    if (!respuesta.ok) throw new Error('No se pudo guardar la comuna.');
    return adaptarUsuario(await respuesta.json());
}