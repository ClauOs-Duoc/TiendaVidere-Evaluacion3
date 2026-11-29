import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import Text from '../components/atoms/Text';
import ProductCard from '../components/organisms/ProductCard';
import useProductos from '../hooks/useProductos';
import '../styles/pages/Store.css';

function Store() {
    const { productos, cargando, error } = useProductos();

    // Ordena por la primera categoría de cada producto, los que no tienen los manda al final
    // Aunque en realidad deberia poner una validacion que prohiba subir productos sin categorias
    // Como sea, lo vere luego si tengo tiempo
    const ordenados = [...productos].sort((a, b) =>
        (a.categorias?.[0]?.nombreCategoria ?? '~').localeCompare(b.categorias?.[0]?.nombreCategoria ?? '~', 'es'));

    return (
        <Container className="store">
            <Text variant="h1">Tienda</Text>
            {cargando && <Text>Cargando productos...</Text>}
            {error && <Text>No se pudieron cargar los productos. Revisa que la API esté encendida.</Text>}
            <Row xs={1} sm={2} lg={4}>
                {ordenados.map((product) => (
                    <Col key={product.id} className="store__col">
                        <ProductCard product={product} />
                    </Col>
                ))}
            </Row>
        </Container>
    );
}

export default Store;