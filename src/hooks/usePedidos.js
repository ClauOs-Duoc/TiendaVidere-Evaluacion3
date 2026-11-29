import { useEffect, useState } from 'react';
import { obtenerPedidosDeUsuario } from '../services/orderService';

function usePedidos(usuarioId) {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(Boolean(usuarioId));
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!usuarioId) return;
        let activo = true;
        obtenerPedidosDeUsuario(usuarioId)
            .then((lista) => { if (activo) setPedidos(lista); })
            .catch((e) => { if (activo) setError(e.message); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, [usuarioId]);

    return { pedidos, cargando, error };
}

export default usePedidos;