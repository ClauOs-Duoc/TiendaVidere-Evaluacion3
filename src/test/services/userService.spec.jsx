import {
    registrarUsuario, iniciarSesion, obtenerUsuarios, obtenerUsuarioPorId,
    cambiarNombreUsuario, obtenerRegiones, obtenerComunas, cambiarComunaUsuario,
} from '../../services/userService';
import { simularApi, respuesta, listaHal, usuarioApi, COMUNA_MAIPU } from '../helpers/apiFalsa';

const MSJ_APAGADA = 'No se pudo conectar con la API. Revisa que esté encendida.';

describe('userService', () => {
    describe('registrarUsuario', () => {
        const datos = { nombreUsuario: 'Ana', correo: 'ana@gmail.com', contrasena: '1234' };

        it('envía los datos con el campo contrasenna que espera la API', async () => {
            const llamadas = simularApi({ 'POST /api/v1/usuarios': respuesta(usuarioApi(3, 'Ana', 'ana@gmail.com'), 201) });
            const u = await registrarUsuario(datos);
            expect(u.id).toBe(3);
            expect(llamadas[0].cuerpo).toEqual({ nombreUsuario: 'Ana', correo: 'ana@gmail.com', contrasenna: '1234' });
        });

        it('avisa si el correo ya existe (409)', async () => {
            simularApi({ 'POST /api/v1/usuarios': respuesta(null, 409) });
            await expectAsync(registrarUsuario(datos)).toBeRejectedWithError('Ya existe una cuenta con ese correo.');
        });

        it('avisa si los datos son inválidos (400)', async () => {
            simularApi({ 'POST /api/v1/usuarios': respuesta(null, 400) });
            await expectAsync(registrarUsuario(datos)).toBeRejectedWithError(/Datos inválidos/);
        });

        it('avisa si la API está apagada', async () => {
            simularApi({});
            await expectAsync(registrarUsuario(datos)).toBeRejectedWithError(MSJ_APAGADA);
        });
    });

    describe('iniciarSesion', () => {
        it('devuelve el usuario como cliente cuando las credenciales son correctas', async () => {
            simularApi({ 'POST /api/v1/auth/login': respuesta(usuarioApi(2, 'Ana', 'ana@gmail.com')) });
            const u = await iniciarSesion('ana@gmail.com', '1234');
            expect(u.id).toBe(2);
            expect(u.esAdmin).toBeFalse();
        });

        it('marca esAdmin cuando el rol es ADMIN', async () => {
            simularApi({ 'POST /api/v1/auth/login': respuesta(usuarioApi(1, 'Jefe', 'jefe@tiendavidere.com', 'ADMIN')) });
            expect((await iniciarSesion('jefe@tiendavidere.com', 'x')).esAdmin).toBeTrue();
        });

        it('devuelve null si las credenciales son incorrectas (401)', async () => {
            simularApi({ 'POST /api/v1/auth/login': respuesta(null, 401) });
            expect(await iniciarSesion('ana@gmail.com', 'mala')).toBeNull();
        });

        it('lanza error si la API está apagada', async () => {
            simularApi({});
            await expectAsync(iniciarSesion('a@a.cl', '1')).toBeRejectedWithError(MSJ_APAGADA);
        });
    });

    describe('obtenerUsuarios', () => {
        it('traduce la lista de usuarios', async () => {
            simularApi({ 'GET /api/v1/usuarios': respuesta(listaHal('usuarioList', [
                usuarioApi(1, 'Jefe', 'j@tiendavidere.com', 'ADMIN'), usuarioApi(2, 'Ana', 'ana@gmail.com'),
            ])) });
            const lista = await obtenerUsuarios();
            expect(lista.map((u) => u.nombreUsuario)).toEqual(['Jefe', 'Ana']);
        });

        it('devuelve lista vacía con 204', async () => {
            simularApi({ 'GET /api/v1/usuarios': respuesta(null, 204) });
            expect(await obtenerUsuarios()).toEqual([]);
        });

        it('lanza error si la API falla (500)', async () => {
            simularApi({ 'GET /api/v1/usuarios': respuesta(null, 500) });
            await expectAsync(obtenerUsuarios()).toBeRejectedWithError('No se pudieron cargar los usuarios.');
        });
    });

    describe('obtenerUsuarioPorId', () => {
        it('incluye la comuna y la región si el usuario las tiene', async () => {
            simularApi({ 'GET /api/v1/usuarios/1': respuesta(usuarioApi(1, 'Ana', 'a@a.cl', 'CLIENTE', { comuna: COMUNA_MAIPU, compras: 4 })) });
            const u = await obtenerUsuarioPorId(1);
            expect(u.comuna).toEqual({ id: 5, nombre: 'Maipú', regionId: 7, regionNombre: 'Metropolitana de Santiago' });
            expect(u.compras).toBe(4);
        });

        it('deja comuna en null y compras en 0 si faltan', async () => {
            simularApi({ 'GET /api/v1/usuarios/1': respuesta({ idUsuario: 1, nombreUsuario: 'Ana', correo: 'a@a.cl', rol: { nombreRol: 'CLIENTE' } }) });
            const u = await obtenerUsuarioPorId(1);
            expect(u.comuna).toBeNull();
            expect(u.compras).toBe(0);
        });

        it('devuelve null si no existe (404) o el id es inválido (400)', async () => {
            simularApi({
                'GET /api/v1/usuarios/99': respuesta(null, 404),
                'GET /api/v1/usuarios/abc': respuesta(null, 400),
            });
            expect(await obtenerUsuarioPorId(99)).toBeNull();
            expect(await obtenerUsuarioPorId('abc')).toBeNull();
        });
    });

    describe('cambiarNombreUsuario', () => {
        it('envía PATCH con el nombre nuevo y devuelve el usuario', async () => {
            const llamadas = simularApi({ 'PATCH /api/v1/usuarios/1': respuesta(usuarioApi(1, 'Nuevo', 'a@a.cl')) });
            const u = await cambiarNombreUsuario(1, 'Nuevo');
            expect(u.nombreUsuario).toBe('Nuevo');
            expect(llamadas[0].cuerpo).toEqual({ nombreUsuario: 'Nuevo' });
        });

        it('avisa si el nombre es inválido (400)', async () => {
            simularApi({ 'PATCH /api/v1/usuarios/1': respuesta(null, 400) });
            await expectAsync(cambiarNombreUsuario(1, '')).toBeRejectedWithError(/no puede estar vacío/);
        });

        it('avisa si el usuario no existe (404)', async () => {
            simularApi({ 'PATCH /api/v1/usuarios/1': respuesta(null, 404) });
            await expectAsync(cambiarNombreUsuario(1, 'X')).toBeRejectedWithError('El usuario no existe.');
        });
    });

    describe('regiones y comunas', () => {
        it('obtenerRegiones traduce la lista', async () => {
            simularApi({ 'GET /api/v1/regiones': respuesta(listaHal('regionList', [{ idRegion: 7, nombreRegion: 'RM' }])) });
            expect(await obtenerRegiones()).toEqual([{ id: 7, nombre: 'RM' }]);
        });

        it('obtenerRegiones devuelve [] con 204', async () => {
            simularApi({ 'GET /api/v1/regiones': respuesta(null, 204) });
            expect(await obtenerRegiones()).toEqual([]);
        });

        it('obtenerComunas pide solo las comunas de la región', async () => {
            const llamadas = simularApi({ 'GET /api/v1/comunas?regionId=7': respuesta(listaHal('comunaList', [{ idComuna: 5, nombreComuna: 'Maipú' }])) });
            expect(await obtenerComunas(7)).toEqual([{ id: 5, nombre: 'Maipú' }]);
            expect(llamadas[0].ruta).toBe('/api/v1/comunas?regionId=7');
        });

        it('obtenerComunas lanza error si la API falla', async () => {
            simularApi({ 'GET /api/v1/comunas?regionId=7': respuesta(null, 500) });
            await expectAsync(obtenerComunas(7)).toBeRejectedWithError('No se pudieron cargar las comunas.');
        });
    });

    describe('cambiarComunaUsuario', () => {
        it('envía la comuna elegida y devuelve el usuario actualizado', async () => {
            const llamadas = simularApi({ 'PATCH /api/v1/usuarios/1/comuna': respuesta(usuarioApi(1, 'Ana', 'a@a.cl', 'CLIENTE', { comuna: COMUNA_MAIPU })) });
            const u = await cambiarComunaUsuario(1, 5);
            expect(u.comuna.nombre).toBe('Maipú');
            expect(llamadas[0].cuerpo).toEqual({ comunaId: 5 });
        });

        it('avisa si el usuario o la comuna no existe (404)', async () => {
            simularApi({ 'PATCH /api/v1/usuarios/1/comuna': respuesta(null, 404) });
            await expectAsync(cambiarComunaUsuario(1, 5)).toBeRejectedWithError('El usuario o la comuna no existe.');
        });

        it('avisa si la API falla (500)', async () => {
            simularApi({ 'PATCH /api/v1/usuarios/1/comuna': respuesta(null, 500) });
            await expectAsync(cambiarComunaUsuario(1, 5)).toBeRejectedWithError('No se pudo guardar la comuna.');
        });
    });
});