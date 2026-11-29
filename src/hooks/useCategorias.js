import { useEffect, useState } from 'react';
import { obtenerCategorias } from '../services/productService';

function useCategorias() {
    const [categorias, setCategorias] = useState([]);

    useEffect(() => {
        let activo = true;
        obtenerCategorias()
            .then((lista) => { if (activo) setCategorias(lista); })
            .catch(() => {});
        return () => { activo = false; };
    }, []);

    return { categorias };
}

export default useCategorias;