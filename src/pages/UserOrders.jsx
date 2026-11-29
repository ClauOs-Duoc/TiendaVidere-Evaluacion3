import React, { useEffect, useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import Text from '../components/atoms/Text';
import Button from '../components/atoms/Button';
import OrderCard from '../components/organisms/OrderCard';
import usePedidos from '../hooks/usePedidos';
import { obtenerUsuarioPorId } from '../services/userService';
import '../styles/pages/UserOrders.css';
import NotFound from './NotFound';

function UserOrders() {
    const { id } = useParams();
    const navigate = useNavigate();
    const vistaAdmin = Boolean(id);
    const usuarioId = id ?? localStorage.getItem('sesionId');

    const { pedidos, cargando, error } = usePedidos(usuarioId);
    const [nombre, setNombre] = useState('');
    const [noExiste, setNoExiste] = useState(false);

    useEffect(() => {
        if (!vistaAdmin) return;
        let activo = true;
        obtenerUsuarioPorId(id)
            .then((u) => {
                if (!activo) return;
                if (u) setNombre(u.nombreUsuario);
                else setNoExiste(true);
            })
            .catch(() => {});
        return () => { activo = false; };
    }, [id, vistaAdmin]);

    if (noExiste) {
        return (
            <NotFound
                titulo="Usuario no encontrado"
                mensaje="El usuario que buscas no existe."
                rutaVolver="/admin/usuarios"
                textoVolver="Volver a usuarios"
            />
        );
    }

    const titulo = vistaAdmin
        ? `Historial de compras${nombre ? ' de ' + nombre : ''}`
        : 'Mis pedidos';

    return (
        <Container className="user-orders">
            <Text variant="h1">{titulo}</Text>

            {vistaAdmin && (
                <Button className="boton-sesion-registro" onClick={() => navigate('/admin/usuarios')}>
                    Volver a usuarios
                </Button>
            )}

            {!usuarioId && <Text>Inicia sesión para ver tus pedidos.</Text>}
            {cargando && <Text>Cargando pedidos...</Text>}
            {error && <Text>{error}</Text>}

            {usuarioId && !cargando && !error && pedidos.length === 0 && (
                <>
                    <Text>{vistaAdmin ? 'Este usuario aún no tiene pedidos.' : 'Aún no has hecho pedidos.'}</Text>
                    {!vistaAdmin && (
                        <Button className="boton-sesion-registro" onClick={() => navigate('/tienda')}>
                            Ir a la tienda
                        </Button>
                    )}
                </>
            )}

            <Row xs={1} sm={2} lg={3} className="user-orders__fila">
                {pedidos.map((pedido) => (
                    <Col key={pedido.id} className="user-orders__col">
                        <OrderCard pedido={pedido} />
                    </Col>
                ))}
            </Row>
        </Container>
    );
}

export default UserOrders;