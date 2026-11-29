import React from 'react';
import { Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Text from '../components/atoms/Text';
import Button from '../components/atoms/Button';

// Pantalla de error reutilizable con el error 404 como predeterminado
// Gracias Usuario de Github por ahorrarme hacer un monton de paginas por cada error
function NotFound({
    codigo = '404',
    titulo = 'Página no encontrada',
    mensaje = 'La dirección que escribiste no existe o fue movida.',
    rutaVolver = '/',
    textoVolver = 'Volver al inicio',
    onReintentar,
}) {
    const navigate = useNavigate();

    return (
        <Container className="text-center py-5">
            <Text variant="h1">{codigo}</Text>
            <Text variant="h2">{titulo}</Text>
            <Text>{mensaje}</Text>
            {onReintentar && (
                <Button className="boton-sesion-registro" onClick={onReintentar}>Reintentar</Button>
            )}
            <Button className="boton-sesion-registro" onClick={() => navigate(rutaVolver)}>{textoVolver}</Button>
        </Container>
    );
}

export default NotFound;