import { useEffect, useState } from 'react';
import { obtenerProductos } from '../services/productService';

function useProductos() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let activo = true;
        obtenerProductos()
            .then((lista) => { if (activo) setProductos(lista); })
            .catch((e) => { if (activo) setError(e.message); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, [version]);

    const recargar = () => setVersion((v) => v + 1);

    return { productos, cargando, error, recargar };
}

export default useProductos;