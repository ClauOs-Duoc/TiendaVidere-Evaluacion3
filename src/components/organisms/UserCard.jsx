import React from 'react';
import { Card } from 'react-bootstrap';
import Image from '../atoms/Image';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
import '../../styles/organisms/UserCard.css';

function UserCard({ usuario, esActual, onVerPedidos }) {
    return (
        <Card className="user-card">
            <Image src="/images/iconoPerfil192x192.webp" alt={'Foto de ' + usuario.nombreUsuario} className="user-card__avatar" />
            <Card.Body className="user-card__cuerpo">
                <Text variant="h5">{usuario.nombreUsuario}{esActual ? ' (tú)' : ''}</Text>
                <Text>{usuario.correo}</Text>
                <Text>Rol: {usuario.esAdmin ? 'Administrador' : 'Cliente'}</Text>
                <Text>Compras: {usuario.compras}</Text>
                {onVerPedidos && (
                    <Button className="boton-sesion-registro" onClick={() => onVerPedidos(usuario)}>
                        Ver historial de compras
                    </Button>
                )}
            </Card.Body>
        </Card>
    );
}

export default UserCard;