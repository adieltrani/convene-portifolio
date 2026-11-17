// Endereco do Backend
// Em producao (Vercel) defina a variavel REACT_APP_API_URL com a URL do backend
// Rodando local, usa o servidor da porta 3000
const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default API_URL;
