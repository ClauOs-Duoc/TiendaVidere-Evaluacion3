import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Div from '../components/atoms/Div';
import Text from '../components/atoms/Text';
import ProductForm from '../components/organisms/ProductForm';
import NotFound from './NotFound';
import { obtenerProductoPorId, actualizarProducto } from '../services/productService';

function AdminProductEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [producto, setProducto] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let activo = true;
        obtenerProductoPorId(id)
            .then((p) => { if (activo) setProducto(p); })
            .catch(() => { if (activo) setProducto(null); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, [id]);

    const guardar = async (datos) => {
        await actualizarProducto(id, datos);
        alert('Producto actualizado con éxito.');
        navigate('/admin/productos');
    };

    if (cargando) {
        return <Div className="admin-form-page"><Text>Cargando producto...</Text></Div>;
    }

    if (!producto) {
        return (
            <NotFound
                titulo="Producto no encontrado"
                mensaje="El producto que quieres editar no existe."
                rutaVolver="/admin/productos"
                textoVolver="Volver a productos"
            />
        );
    }

    return (
        <Div className="admin-form-page">
            <Text variant="h1">Editar producto</Text>
            <ProductForm
                productoInicial={producto}
                onGuardar={guardar}
                onCancelar={() => navigate('/admin/productos')}
            />
        </Div>
    );
}

export default AdminProductEdit;