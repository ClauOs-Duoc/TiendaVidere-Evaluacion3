import React, { useEffect, useState } from 'react';
import { Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Div from '../atoms/Div';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
import FormField from '../molecules/FormField';
import { obtenerMetodosPago, obtenerMetodosEnvio, crearPedido } from '../../services/orderService';
import { obtenerRegiones, obtenerComunas, obtenerUsuarioPorId } from '../../services/userService';
import '../../styles/organisms/PaymentForm.css';

const datosTarjeta = {
    numeroTarjeta: '1234567890123456',
    vencimiento: '12/26',
    cvv: '123',
    contrasenaTarjeta: 'clave123',
};

// Lee del carrito guardado en el navegador, los productos y cantidades
function leerItemsCarrito() {
    return Object.keys(localStorage)
        .filter((clave) => /^producto\d+$/.test(clave))
        .map((clave) => ({
            productoId: Number(clave.replace('producto', '')),
            cantidad: Number(localStorage.getItem(clave)),
        }))
        .filter((item) => item.cantidad > 0);
}

function vaciarCarrito() {
    Object.keys(localStorage)
        .filter((clave) => /^producto\d+$/.test(clave))
        .forEach((clave) => localStorage.removeItem(clave));
}

function PaymentForm() {
    const navigate = useNavigate();
    const [numeroTarjeta, setNumeroTarjeta] = useState('');
    const [vencimiento, setVencimiento] = useState('');
    const [cvv, setCvv] = useState('');
    const [contrasenaPago, setContrasenaPago] = useState('');

    const [direccion, setDireccion] = useState('');
    const [metodosPago, setMetodosPago] = useState([]);
    const [metodosEnvio, setMetodosEnvio] = useState([]);
    const [metodoPagoId, setMetodoPagoId] = useState('');
    const [metodoEnvioId, setMetodoEnvioId] = useState('');
    const [procesando, setProcesando] = useState(false);
    const [regiones, setRegiones] = useState([]);
    const [comunas, setComunas] = useState([]);
    const [regionId, setRegionId] = useState('');
    const [comunaId, setComunaId] = useState('');

    useEffect(() => {
        let activo = true;
        obtenerMetodosPago()
            .then((lista) => { if (activo) setMetodosPago(lista); })
            .catch(() => {});

        obtenerMetodosEnvio()
            .then((lista) => { if (activo) setMetodosEnvio(lista); })
            .catch(() => {});

        obtenerRegiones()
            .then((lista) => { if (activo) setRegiones(lista); })
            .catch(() => {});
        const idSesion = localStorage.getItem('sesionId');
        if (idSesion) {
            // si el usuario ya guardó su comuna, queda elegida
            obtenerUsuarioPorId(idSesion)
                .then((u) => {
                    if (activo && u?.comuna) {
                        setRegionId(String(u.comuna.regionId));
                        setComunaId(String(u.comuna.id));
                    }
                })
                .catch(() => {});
        }

        return () => { activo = false; };
    }, []);

    useEffect(() => {
        if (!regionId) return;
        let activo = true;
        obtenerComunas(regionId)
            .then((lista) => { if (activo) setComunas(lista); })
            .catch(() => {});
        return () => { activo = false; };
    }, [regionId]);

    const procesarPago = async () => {
        const numero = numeroTarjeta.trim();
        const venc = vencimiento.trim();
        const codigo = cvv.trim();
        const clave = contrasenaPago.trim();
        const direccionLimpia = direccion.trim();

        if (!numero || !venc || !codigo || !clave) {
            alert('No puede haber campos vacios.');
            return;
        }

        if (!direccionLimpia) {
            alert('Ingrese la dirección de envío.');
            return;
        }

        if (direccionLimpia.length > 100) {
            alert('La dirección admite hasta 100 caracteres.');
            return;
        }

        if (!metodoPagoId || !metodoEnvioId) {
            alert('Seleccione el método de pago y el método de envío.');
            return;
        }

        if (!comunaId) {
            alert('Seleccione la región y la comuna de envío.');
            return;
        }

        if (!/^(\d{4}\s?){4}$/.test(numero)) {
            alert('El número de tarjeta no es válido.');
            return;
        }

        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(venc)) {
            alert('El vencimiento no es valido.');
            return;
        }

        if (!/^\d{3}$/.test(codigo)) {
            alert('El código de seguridad no es valido.');
            return;
        }

        const coincide =
            numero.replace(/\s/g, '') === datosTarjeta.numeroTarjeta &&
            venc === datosTarjeta.vencimiento &&
            codigo === datosTarjeta.cvv &&
            clave === datosTarjeta.contrasenaTarjeta;

        if (!coincide) {
            alert('Datos de pago incorrectos. Intenta nuevamente.');
            return;
        }

        await finalizarPago(direccionLimpia);
    };

    const finalizarPago = async (direccionLimpia) => {
        const usuarioId = localStorage.getItem('sesionId');
        const items = leerItemsCarrito();

        if (!usuarioId) {
            alert('Debes iniciar sesión para comprar.');
            return;
        }
        if (items.length === 0) {
            alert('Tu carrito está vacío.');
            return;
        }

        setProcesando(true);
        try {
            await crearPedido({
                usuarioId: Number(usuarioId),
                metodoPagoId: Number(metodoPagoId),
                metodoEnvioId: Number(metodoEnvioId),
                comunaId: Number(comunaId),
                direccion: direccionLimpia,
                items,
            });
            vaciarCarrito();
            alert('¡Pago realizado con éxito! Gracias por tu compra.');
            navigate('/mis-pedidos');
        } catch (error) {
            alert(error.message);
        } finally {
            setProcesando(false);
        }
    };

    return (
        <Div className="payment-form">
            <FormField id="direccionEnvio" label="Dirección de envío:" placeholder="Ingrese su dirección"
                value={direccion} onChange={(e) => setDireccion(e.target.value)} />

            <Div className="form-field">
                <Text variant="label" htmlFor="pagoRegion" className="form-field__label">Región:</Text>
                <Form.Select id="pagoRegion" value={regionId}
                    onChange={(e) => { setRegionId(e.target.value); setComunaId(''); }}>
                    <option value="">Seleccione...</option>
                    {regiones.map((r) => (
                        <option key={r.id} value={r.id}>{r.nombre}</option>
                    ))}
                </Form.Select>
            </Div>

            <Div className="form-field">
                <Text variant="label" htmlFor="pagoComuna" className="form-field__label">Comuna:</Text>
                <Form.Select id="pagoComuna" value={comunaId} disabled={!regionId}
                    onChange={(e) => setComunaId(e.target.value)}>
                    <option value="">Seleccione...</option>
                    {comunas.map((c) => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                </Form.Select>
            </Div>

            <Div className="form-field">
                <Text variant="label" htmlFor="metodoPago" className="form-field__label">Método de pago:</Text>
                <Form.Select id="metodoPago" value={metodoPagoId} onChange={(e) => setMetodoPagoId(e.target.value)}>
                    <option value="">Seleccione...</option>
                    {metodosPago.map((m) => (
                        <option key={m.id} value={m.id}>{m.nombre}</option>
                    ))}
                </Form.Select>
            </Div>

            <Div className="form-field">
                <Text variant="label" htmlFor="metodoEnvio" className="form-field__label">Método de envío:</Text>
                <Form.Select id="metodoEnvio" value={metodoEnvioId} onChange={(e) => setMetodoEnvioId(e.target.value)}>
                    <option value="">Seleccione...</option>
                    {metodosEnvio.map((m) => (
                        <option key={m.id} value={m.id}>{m.nombre}</option>
                    ))}
                </Form.Select>
            </Div>

            <FormField id="numeroTarjeta" label="Número de la Tarjeta:" placeholder="Ingrese su tarjeta"
                value={numeroTarjeta} onChange={(e) => setNumeroTarjeta(e.target.value)} />
            <FormField id="vencimiento" label="MM/YY de la tarjeta:" placeholder="Ingrese el MM/YY"
                value={vencimiento} onChange={(e) => setVencimiento(e.target.value)} />
            <FormField id="cvv" label="CVV de la Tarjeta:" placeholder="Ingrese el CVV"
                value={cvv} onChange={(e) => setCvv(e.target.value)} />
            <FormField id="contrasenaPago" label="Contraseña de la Tarjeta:" type="password" placeholder="Ingrese la contraseña"
                value={contrasenaPago} onChange={(e) => setContrasenaPago(e.target.value)} />

            <Div className="payment-form__botones">
                <Button className="boton-sesion-registro" onClick={() => navigate('/cart')} disabled={procesando}>
                    Cancelar
                </Button>
                <Button className="boton-sesion-registro" onClick={procesarPago} disabled={procesando}>
                    {procesando ? 'Procesando...' : 'Proceder'}
                </Button>
            </Div>
        </Div>
    );
}

// Juro por dios que tendre pesadichas con este organismo, en que rayos estaba pensando?

export default PaymentForm;