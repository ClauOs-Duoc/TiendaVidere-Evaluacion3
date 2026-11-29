import React, { useState } from 'react';
import { Form } from 'react-bootstrap';
import Div from '../atoms/Div';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
import Image from '../atoms/Image';
import { Input } from '../atoms/Input';
import FormField from '../molecules/FormField';
import useCategorias from '../../hooks/useCategorias';
import { subirImagen } from '../../services/imgbbService';
import '../../styles/organisms/ProductForm.css';

function ProductForm({ productoInicial = null, onGuardar, onCancelar }) {
    const { categorias } = useCategorias();

    const [name, setName] = useState(productoInicial?.name ?? '');
    const [precio, setPrecio] = useState(productoInicial?.precio ?? '');
    const [stock, setStock] = useState(productoInicial?.stock ?? '');
    const [especificaciones, setEspecificaciones] = useState(productoInicial?.especificaciones ?? '');
    const [descripcion, setDescripcion] = useState(productoInicial?.descripcion ?? '');
    const [advertencia, setAdvertencia] = useState(productoInicial?.advertencia ?? '');
    const [categoriasIds, setCategoriasIds] = useState(
        productoInicial?.categorias?.map((c) => c.idCategoria) ?? []
    );
    const [archivo, setArchivo] = useState(null);
    const [vistaPrevia, setVistaPrevia] = useState(productoInicial?.image ?? '');
    const [guardando, setGuardando] = useState(false);

    const elegirImagen = (e) => {
        const elegido = e.target.files[0];
        if (!elegido) return;
        setArchivo(elegido);
        setVistaPrevia(URL.createObjectURL(elegido));
    };

    const alternarCategoria = (id) => {
        setCategoriasIds((actuales) =>
            actuales.includes(id) ? actuales.filter((x) => x !== id) : [...actuales, id]
        );
    };

    const guardar = async () => {
        const nombreLimpio = name.trim();

        if (!nombreLimpio) { alert('El nombre es obligatorio.'); return; }
        if (nombreLimpio.length > 60) { alert('El nombre admite hasta 60 caracteres.'); return; }
        if (precio === '' || !Number.isInteger(Number(precio)) || Number(precio) < 0) {
            alert('El precio debe ser un número entero de 0 o más.'); return;
        }
        if (stock === '' || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
            alert('El stock debe ser un número entero de 0 o más.'); return;
        }
        if (especificaciones.length > 300) { alert('Las especificaciones admiten hasta 300 caracteres.'); return; }
        if (descripcion.length > 500) { alert('La descripción admite hasta 500 caracteres.'); return; }
        if (advertencia.length > 500) { alert('La advertencia admite hasta 500 caracteres.'); return; }
        if (!archivo && !productoInicial?.image) { alert('Selecciona una imagen para el producto.'); return; }

        setGuardando(true);
        try {
            const image = archivo ? await subirImagen(archivo) : productoInicial.image;
            await onGuardar({
                name: nombreLimpio,
                precio: Number(precio),
                stock: Number(stock),
                especificaciones,
                descripcion,
                advertencia,
                image,
                categoriasIds,
            });
        } catch (error) {
            alert(error.message);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <Div className="product-form">
            <FormField id="nombreProducto" label="Nombre:" placeholder="Nombre del producto"
                value={name} onChange={(e) => setName(e.target.value)} />
            <FormField id="precioProducto" label="Precio (monedas de oro):" type="number" placeholder="Precio"
                value={precio} onChange={(e) => setPrecio(e.target.value)} />
            <FormField id="stockProducto" label="Stock:" type="number" placeholder="Unidades disponibles"
                value={stock} onChange={(e) => setStock(e.target.value)} />
            <FormField id="especificacionesProducto" label="Especificaciones:" type="textarea" placeholder="Especificaciones"
                value={especificaciones} onChange={(e) => setEspecificaciones(e.target.value)} />
            <FormField id="descripcionProducto" label="Descripción:" type="textarea" placeholder="Descripción"
                value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
            <FormField id="advertenciaProducto" label="Advertencia:" type="textarea" placeholder="Advertencia"
                value={advertencia} onChange={(e) => setAdvertencia(e.target.value)} />

            <Div className="form-field">
                <Text variant="label" className="form-field__label">Categorías:</Text>
                <Div className="product-form__categorias">
                    {categorias.map((c) => (
                        <Form.Check
                            key={c.idCategoria}
                            id={`categoria-${c.idCategoria}`}
                            type="checkbox"
                            label={c.nombreCategoria}
                            checked={categoriasIds.includes(c.idCategoria)}
                            onChange={() => alternarCategoria(c.idCategoria)}
                        />
                    ))}
                </Div>
            </Div>

            <Div className="form-field">
                <Text variant="label" htmlFor="imagenProducto" className="form-field__label">Imagen:</Text>
                <Input id="imagenProducto" type="file" accept="image/*" onChange={elegirImagen} />
                {vistaPrevia && (
                    <Image src={vistaPrevia} alt="Vista previa" className="product-form__vista-previa" />
                )}
            </Div>

            <Div className="product-form__botones">
                <Button className="boton-sesion-registro" onClick={onCancelar} disabled={guardando}>
                    Cancelar
                </Button>
                <Button className="boton-sesion-registro" onClick={guardar} disabled={guardando}>
                    {guardando ? 'Guardando...' : 'Guardar'}
                </Button>
            </Div>
        </Div>
    );
}

export default ProductForm;