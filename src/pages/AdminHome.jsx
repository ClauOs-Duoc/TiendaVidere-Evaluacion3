import React, { useEffect, useState } from 'react';
import { Container } from 'react-bootstrap';
import Text from '../components/atoms/Text';
import { obtenerUsuarioPorId } from '../services/userService';
import '../styles/pages/AdminHome.css';

function AdminHome() {
    const idSesion = localStorage.getItem('sesionId');
    const [nombre, setNombre] = useState('Administrador');

    useEffect(() => {
        if (!idSesion) return;
        let activo = true;
        obtenerUsuarioPorId(idSesion)
            .then((u) => { if (activo && u) setNombre(u.nombreUsuario); })
            .catch(() => {});
        return () => { activo = false; };
    }, [idSesion]);

    return (
        <Container className="admin-home">
            <Text variant="h1">Panel de administración</Text>
            <Text>Bienvenido, {nombre}.</Text>
        </Container>
    );
}

export default AdminHome;