import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Text from '../components/atoms/Text';
import Button from '../components/atoms/Button';
import ProductCard from '../components/organisms/ProductCard';
import useProductos from '../hooks/useProductos';
import { eliminarProducto } from '../services/productService';
import '../styles/pages/Store.css';

function AdminProducts() {
    const navigate = useNavigate();
    const { productos, cargando, error, recargar } = useProductos();

    // Ordena por la primera categoría de cada producto, los que no tienen los manda al final
    // Aunque, de nuevo, deberia poner una validacion que prohiba subir productos sin categorias
    // Como sea, lo vere luego si tengo tiempo
    const ordenados = [...productos].sort((a, b) =>
        (a.categorias?.[0]?.nombreCategoria ?? '~').localeCompare(b.categorias?.[0]?.nombreCategoria ?? '~', 'es'));

    const eliminar = async (producto) => {
        if (!window.confirm(`¿Eliminar "${producto.name}"?`)) return;
        try {
            await eliminarProducto(producto.id);
            recargar();
        } catch (e) {
            alert(e.message);
        }
    };

    return (
        <Container className="store">
            <Text variant="h1">Productos</Text>
            <Button className="boton-sesion-registro" onClick={() => navigate('/admin/productos/nuevo')}>
                Nuevo producto
            </Button>
            {cargando && <Text>Cargando productos...</Text>}
            {error && <Text>No se pudieron cargar los productos. Revisa que la API esté encendida.</Text>}
            <Row xs={1} sm={2} lg={4}>
                {ordenados.map((product) => (
                    <Col key={product.id} className="store__col">
                        <ProductCard product={product} admin={true} onEliminar={() => eliminar(product)} />
                    </Col>
                ))}
            </Row>
        </Container>
    );
}

export default AdminProducts;