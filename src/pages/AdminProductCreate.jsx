import React from 'react';
import { useNavigate } from 'react-router-dom';
import Div from '../components/atoms/Div';
import Text from '../components/atoms/Text';
import ProductForm from '../components/organisms/ProductForm';
import { crearProducto } from '../services/productService';

function AdminProductCreate() {
    const navigate = useNavigate();

    const guardar = async (datos) => {
        await crearProducto(datos);
        alert('Producto creado con éxito.');
        navigate('/admin/productos');
    };

    return (
        <Div className="admin-form-page">
            <Text variant="h1">Nuevo producto</Text>
            <ProductForm onGuardar={guardar} onCancelar={() => navigate('/admin/productos')} />
        </Div>
    );
}

export default AdminProductCreate;