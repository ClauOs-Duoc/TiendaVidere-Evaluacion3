import React, { useEffect, useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Text from '../components/atoms/Text';
import UserCard from '../components/organisms/UserCard';
import { obtenerUsuarios } from '../services/userService';
import '../styles/pages/AdminUsers.css';

function AdminUsers() {
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const idSesion = localStorage.getItem('sesionId');

    useEffect(() => {
        let activo = true;
        obtenerUsuarios()
            .then((lista) => { if (activo) setUsuarios(lista); })
            .catch((e) => { if (activo) setError(e.message); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, []);

    return (
        <Container className="admin-users">
            <Text variant="h1">Usuarios</Text>

            {cargando && <Text>Cargando usuarios...</Text>}
            {error && <Text>{error}</Text>}
            {!cargando && !error && usuarios.length === 0 && <Text>No hay usuarios registrados.</Text>}

            <Row xs={1} sm={2} lg={4} className="admin-users__fila">
                {usuarios.map((usuario) => (
                    <Col key={usuario.id} className="admin-users__col">
                        <UserCard
                            usuario={usuario}
                            esActual={String(usuario.id) === idSesion}
                            onVerPedidos={(u) => navigate('/admin/usuarios/' + u.id + '/pedidos')}
                        />
                    </Col>
                ))}
            </Row>
        </Container>
    );
}

export default AdminUsers;