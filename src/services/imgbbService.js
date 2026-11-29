// Sube una imagen a ImgBB y devuelve el link directo
export async function subirImagen(archivo) {
    const clave = (import.meta.env?.VITE_IMGBB_KEY ?? '').trim();

    if (!clave) {
        throw new Error('Falta la clave de ImgBB. Revisa el archivo .env y reinicia npm run dev.');
    }
    if (/[${}"'\s]/.test(clave)) {
        throw new Error('La clave de ImgBB en el .env tiene caracteres raros (llaves, $, comillas o espacios). Debe ir sola, tal cual la entrega ImgBB.');
    }

    const datos = new FormData();
    datos.append('image', archivo);

    let respuesta;
    try {
        respuesta = await fetch(`https://api.imgbb.com/1/upload?key=${clave}`, {
            method: 'POST',
            body: datos,
        });
    } catch {
        throw new Error('No se pudo conectar con ImgBB. Revisa tu conexión a internet.');
    }

    let resultado = null;
    try {
        resultado = await respuesta.json();
    } catch {}

    if (!respuesta.ok || !resultado?.success) {
        const motivo = resultado?.error?.message ?? `código ${respuesta.status}`;
        throw new Error(`ImgBB rechazó la imagen: ${motivo}`);
    }
    return resultado.data.url;
}