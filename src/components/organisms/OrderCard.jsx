import React from 'react';
import { Card } from 'react-bootstrap';
import Div from '../atoms/Div';
import Image from '../atoms/Image';
import Text from '../atoms/Text';
import '../../styles/organisms/OrderCard.css';

function formatearFecha(fecha) {
    const d = new Date(fecha);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' });
}

function OrderCard({ pedido }) {
    return (
        <Card className="order-card">
            <Card.Body className="order-card__cuerpo">
                <Text variant="h5">Pedido #{pedido.id}</Text>
                <Text className="order-card__fecha">{formatearFecha(pedido.fecha)}</Text>

                <Div className="order-card__items">
                    {pedido.items.map((item) => (
                        <Div key={item.id} className="order-card__item">
                            {item.imagen && (
                                <Image src={item.imagen} alt={item.nombre} className="order-card__imagen" />
                            )}
                            <Text variant="span">
                                {item.cantidad} × {item.nombre} ({item.cantidad * item.precioUnitario} monedas)
                            </Text>
                        </Div>
                    ))}
                </Div>

                <Text>Pago: {pedido.metodoPago}</Text>
                <Text>Envío: {pedido.metodoEnvio}</Text>
                <Text>Dirección: {pedido.direccion}</Text>
                {pedido.comuna && <Text>Comuna: {pedido.comuna}</Text>}
                <Text className="order-card__total">Total: {pedido.total} Monedas de oro</Text>
            </Card.Body>
        </Card>
    );
}

export default OrderCard;