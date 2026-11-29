import React, { useEffect, useState } from 'react';
import { Form } from 'react-bootstrap';
import Div from '../atoms/Div';
import Image from '../atoms/Image';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
import FormField from '../molecules/FormField';
import {
    obtenerUsuarioPorId, cambiarNombreUsuario,
    obtenerRegiones, obtenerComunas, cambiarComunaUsuario,
} from '../../services/userService';
import '../../styles/organisms/ProfileCard.css';

function ProfileCard() {
    const idSesion = localStorage.getItem('sesionId');
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(Boolean(idSesion));
    const [nuevoNombre, setNuevoNombre] = useState('');

    const [regiones, setRegiones] = useState([]);
    const [comunas, setComunas] = useState([]);
    const [regionId, setRegionId] = useState('');
    const [comunaId, setComunaId] = useState('');

    useEffect(() => {
        if (!idSesion) return;
        let activo = true;
        obtenerUsuarioPorId(idSesion)
            .then((u) => {
                if (!activo) return;
                setUsuario(u);
                if (u?.comuna) {
                    setRegionId(String(u.comuna.regionId));
                    setComunaId(String(u.comuna.id));
                }
            })
            .catch(() => {})
            .finally(() => { if (activo) setCargando(false); });
        obtenerRegiones()
            .then((lista) => { if (activo) setRegiones(lista); })
            .catch(() => {});
        return () => { activo = false; };
    }, [idSesion]);

    // Cada vez que cambia la región, se cargan sus comunas
    useEffect(() => {
        if (!regionId) return;
        let activo = true;
        obtenerComunas(regionId)
            .then((lista) => { if (activo) setComunas(lista); })
            .catch(() => {});
        return () => { activo = false; };
    }, [regionId]);

    const cambiarRegion = (e) => {
        setRegionId(e.target.value);
        setComunaId('');
    };

    const cambiarNombre = async () => {
        const nombre = nuevoNombre.trim();
        if (nombre === '') {
            alert('Ingrese un nombre de usuario válido.');
            return;
        }
        if (nombre.length > 30) {
            alert('El nombre de usuario admite hasta 30 caracteres.');
            return;
        }
        try {
            const actualizado = await cambiarNombreUsuario(idSesion, nombre);
            setUsuario(actualizado);
            setNuevoNombre('');
            alert('Nombre de usuario actualizado.');
        } catch (error) {
            alert(error.message);
        }
    };

    const guardarComuna = async () => {
        if (!comunaId) {
            alert('Seleccione la región y la comuna.');
            return;
        }
        try {
            const actualizado = await cambiarComunaUsuario(idSesion, Number(comunaId));
            setUsuario(actualizado);
            alert('Comuna actualizada.');
        } catch (error) {
            alert(error.message);
        }
    };

    if (cargando) {
        return <Div className="profile-card"><Text>Cargando perfil...</Text></Div>;
    }

    return (
        <Div className="profile-card">
            <Image src="/images/iconoPerfil192x192.webp" alt="Foto de perfil" className="profile-card__avatar" />
            <Text variant="h2">{usuario ? usuario.nombreUsuario : 'Sin nombre'}</Text>
            <Text>Correo: {usuario ? usuario.correo : 'Sin correo'}</Text>
            <Text>Compras realizadas: {usuario ? usuario.compras : 0}</Text>
            <Text>
                Comuna: {usuario?.comuna ? `${usuario.comuna.nombre}, ${usuario.comuna.regionNombre}` : 'Sin definir'}
            </Text>

            <FormField id="nuevoNombre" label="Cambiar nombre de usuario:" placeholder="Ingrese el nuevo nombre"
                value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} />
            <Button className="boton-sesion-registro" onClick={cambiarNombre}>Guardar nombre</Button>

            <Div className="form-field">
                <Text variant="label" htmlFor="perfilRegion" className="form-field__label">Región:</Text>
                <Form.Select id="perfilRegion" value={regionId} onChange={cambiarRegion}>
                    <option value="">Seleccione...</option>
                    {regiones.map((r) => (
                        <option key={r.id} value={r.id}>{r.nombre}</option>
                    ))}
                </Form.Select>
            </Div>

            <Div className="form-field">
                <Text variant="label" htmlFor="perfilComuna" className="form-field__label">Comuna:</Text>
                <Form.Select id="perfilComuna" value={comunaId} disabled={!regionId}
                    onChange={(e) => setComunaId(e.target.value)}>
                    <option value="">Seleccione...</option>
                    {comunas.map((c) => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                </Form.Select>
            </Div>
            <Button className="boton-sesion-registro" onClick={guardarComuna}>Guardar comuna</Button>
        </Div>
    );
}

export default ProfileCard;