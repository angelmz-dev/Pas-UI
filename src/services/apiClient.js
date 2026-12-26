// Lee la variable de entorno o usa fallback seguro
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5246/api";

/**
 * Cliente HTTP centralizado para desacoplar componentes de la URL base y lógica de red.
 */
export async function apiRequest(endpoint, options = {}){
    //asegura que el endpoint comience con "/"
    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${BASE_URL}${cleanEndpoint}`;

    // Encabezados por defecto (preparado para cuando implementes JWT)
    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };

    // Inyección de Token si existe en localStorage
    const token = localStorage.getItem("token");
    if(token){
        headers["Authorization"] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers,
    };

    try {
        const response = await fetch(url,config);

        // Manejo de errores HTTP (4xx, 5xx)
        if(!response.ok){
            const errorData = await response.json().catch(() => null);
            const errorMessage = errorData?.message || `Error ${response.status}: ${response.statusText}`;
            throw new Error(errorMessage);
        }

        //si la respuesta no tiene contenido
        if(response.status === 204){
            return null;
        }
        return await response.json();
     }catch (error) {
        console.error(`[API Error] Falló petición a ${url}:`, error.message);
        throw error;
    }
}