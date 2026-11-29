import React, { useEffect, useState } from 'react';
import { Container, Form, ListGroup, Button as BotonBs } from 'react-bootstrap';
import Div from '../components/atoms/Div';
import Text from '../components/atoms/Text';
import Button from '../components/atoms/Button';
import { TIPOS, listarParametros, crearParametro, eliminarParametro } from '../services/parametroService';
import '../styles/pages/AdminHome.css';

function AdminParametros() {
    const [tipo, setTipo] = useState('categorias');
    const [regiones, setRegiones] = useState([]);
    const [regionId, setRegionId] = useState('');
    const [items, setItems] = useState([]);
    const [nuevo, setNuevo] = useState('');
    const [recarga, setRecarga] = useState(0);

    const config = TIPOS[tipo];
    const tituloLista = `${config.titulo} (${items.length})`;

    // Regiones: sirven para el selector de las comunas
    useEffect(() => {
        let activo = true;
        listarParametros('regiones')
            .then((lista) => {
                if (!activo) return;
                setRegiones(lista);
                setRegionId((anterior) => anterior || String(lista[0]?.id ?? ''));
            })
            .catch(() => {});
        return () => { activo = false; };
    }, [recarga]);

    // La lista que se está viendo
    useEffect(() => {
        if (tipo === 'comunas' && !regionId) return;
        let activo = true;
        listarParametros(tipo, regionId)
            .then((lista) => { if (activo) setItems(lista); })
            .catch((error) => { if (activo) alert(error.message); });
        return () => { activo = false; };
    }, [tipo, regionId, recarga]);

    const cambiarTipo = (e) => {
        setTipo(e.target.value);
        setItems([]);
        setNuevo('');
    };

    const cambiarRegion = (e) => {
        setRegionId(e.target.value);
        setItems([]);
    };

    const agregar = async () => {
        const nombre = nuevo.trim();
        if (nombre === '') {
            alert('Ingrese un nombre.');
            return;
        }
        try {
            await crearParametro(tipo, nombre, regionId);
            setNuevo('');
            setRecarga((n) => n + 1);
        } catch (error) {
            alert(error.message);
        }
    };

    const eliminar = async (item) => {
        if (!window.confirm(`¿Eliminar "${item.nombre}"?`)) return;
        try {
            await eliminarParametro(tipo, item.id);
            if (tipo === 'regiones' && String(item.id) === regionId) setRegionId('');
            setRecarga((n) => n + 1);
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <Container className="admin-home">
            <Text variant="h1">Parámetros</Text>

            <Div className="form-field">
                <Text variant="label" htmlFor="tipoParametro" className="form-field__label">
                    Lista a administrar:
                </Text>
                <Form.Select id="tipoParametro" value={tipo} onChange={cambiarTipo}>
                    {Object.entries(TIPOS).map(([clave, t]) => (
                        <option key={clave} value={clave}>{t.titulo}</option>
                    ))}
                </Form.Select>
            </Div>

            {tipo === 'comunas' && (
                <Div className="form-field">
                    <Text variant="label" htmlFor="regionParametro" className="form-field__label">
                        Región:
                    </Text>
                    <Form.Select id="regionParametro" value={regionId} onChange={cambiarRegion}>
                        {regiones.map((r) => (
                            <option key={r.id} value={r.id}>{r.nombre}</option>
                        ))}
                    </Form.Select>
                </Div>
            )}

            <Div className="form-field">
                <Text variant="label" htmlFor="nuevoParametro" className="form-field__label">
                    {`Nueva ${config.singular}:`}
                </Text>
                <Form.Control id="nuevoParametro" value={nuevo} maxLength={config.max}
                    placeholder={`Nombre de la ${config.singular}`}
                    onChange={(e) => setNuevo(e.target.value)} />
            </Div>
            <Button className="boton-sesion-registro" onClick={agregar}>Agregar</Button>

            <Text variant="h2">{tituloLista}</Text>
            <ListGroup>
                {items.map((item) => (
                    <ListGroup.Item key={item.id} className="d-flex justify-content-between align-items-center">
                        <span>{item.nombre}</span>
                        <BotonBs variant="danger" size="sm" onClick={() => eliminar(item)}>Eliminar</BotonBs>
                    </ListGroup.Item>
                ))}
            </ListGroup>
        </Container>
    );
}

export default AdminParametros;