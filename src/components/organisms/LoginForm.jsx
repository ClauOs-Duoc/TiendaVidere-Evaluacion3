import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Div from '../atoms/Div';
import Button from '../atoms/Button';
import FormField from '../molecules/FormField';
import { iniciarSesion } from '../../services/userService';
import '../../styles/organisms/LoginForm.css';

function LoginForm() {
    const navigate = useNavigate();
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');

    const entrar = async () => {
        const correoLimpio = correo.trim().toLowerCase();

        if (correoLimpio === '' || contrasena === '') {
            alert('Ingrese su correo y su contraseña.');
            return;
        }

        try {
            const usuario = await iniciarSesion(correoLimpio, contrasena);
            if (!usuario) {
                alert('Correo o contraseña incorrectos.');
                return;
            }

            localStorage.setItem('sesionActiva', 'true');
            localStorage.setItem('sesionId', usuario.id);
            localStorage.setItem('sesionCorreo', usuario.correo);
            localStorage.setItem('esAdmin', usuario.esAdmin);
            alert('Sesion iniciada con exito.');

            navigate(usuario.esAdmin ? '/admin' : '/tienda');
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <Div className="login-form">
            <FormField id="correoSesion" label="Correo Electrónico:" type="email" placeholder="Ingrese su correo"
                value={correo} onChange={(e) => setCorreo(e.target.value)} />
            <FormField id="contrasenaSesion" label="Contraseña:" type="password" placeholder="Ingrese su contraseña"
                value={contrasena} onChange={(e) => setContrasena(e.target.value)} />

            <Div className="login-form__botones">
                <Button className="boton-sesion-registro" onClick={() => navigate('/')}>Cancelar</Button>
                <Button className="boton-sesion-registro" onClick={entrar}>Continuar</Button>
            </Div>
        </Div>
    );
}

export default LoginForm;