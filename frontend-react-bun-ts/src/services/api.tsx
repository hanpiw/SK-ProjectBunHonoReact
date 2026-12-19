//import axios
import axios from 'axios';

// Alamat backend bisa diatur lewat environment variable saat deploy.
// Fallback ke localhost agar pengembangan lokal tetap langsung jalan.
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

const Api = axios.create({
    //set default endpoint API
    baseURL: apiBaseUrl
})

export default Api
