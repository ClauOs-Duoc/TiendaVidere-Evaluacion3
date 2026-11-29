import React, { useEffect, useState } from 'react';
import { Container } from 'react-bootstrap';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { obtenerProductoPorId } from '../services/productService';
import Div from '../components/atoms/Div';
import Image from '../components/atoms/Image';
import Text from '../components/atoms/Text';
import Button from '../components/atoms/Button';
import ProductInfo from '../components/molecules/ProductInfo';
import AddToCart from '../components/molecules/AddToCart';
import NotFound from './NotFound';
import '../styles/pages/ProductDetail.css';

function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const esAdmin = pathname.startsWith('/admin');
    const rutaVolver = esAdmin ? '/admin/productos' : '/tienda';

    const [product, setProduct] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        let activo = true;
        obtenerProductoPorId(id)
            .then((p) => { if (activo) setProduct(p); })
            .catch(() => { if (activo) setError(true); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, [id, intento]);

    const reintentar = () => {
        setError(false);
        setCargando(true);
        setIntento((n) => n + 1);
    };

    if (cargando) {
        return (
            <Container className="product-detail">
                <Text>Cargando producto...</Text>
            </Container>
        );
    }

    if (error) {
        return (
            <NotFound
                codigo="Error"
                titulo="No pudimos conectar con el servidor"
                mensaje="Revisa tu conexión o intenta nuevamente en unos minutos."
                rutaVolver={rutaVolver}
                textoVolver="Volver"
                onReintentar={reintentar}
            />
        );
    }

    if (!product) {
        return (
            <NotFound
                titulo="Producto no encontrado"
                mensaje="El producto que buscas no existe o fue retirado de la tienda."
                rutaVolver={rutaVolver}
                textoVolver="Volver"
            />
        );
    }

    const agregarAlCarrito = (cantidad) => {
        const clave = 'producto' + product.id;
        const cantidadActual = Number(localStorage.getItem(clave)) || 0;
        localStorage.setItem(clave, cantidadActual + cantidad);
        alert('Producto añadido con exito al carrito');
    };

    return (
        <Container className="product-detail">
            <Button className="boton-sesion-registro" onClick={() => navigate(rutaVolver)}>Volver</Button>

            <Div className="product-detail__presentacion">
                <Image src={product.image} alt={product.name} className="product-detail__imagen" />
                <ProductInfo
                    name={product.name}
                    precio={product.precio}
                    especificaciones={product.especificaciones}
                />
                {!esAdmin && <AddToCart key={product.id} onAdd={agregarAlCarrito} />}
            </Div>

            <Div className="product-detail__extra">
                {product.descripcion && <Text>Descripción: {product.descripcion}</Text>}
                {product.advertencia && <Text>Advertencia: {product.advertencia}</Text>}
            </Div>
        </Container>
    );
}

export default ProductDetail;