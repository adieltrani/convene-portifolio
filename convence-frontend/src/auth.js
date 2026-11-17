import API_URL from './config';

// Funcoes de login/sessao usadas em todas as paginas

export const getToken = () => localStorage.getItem('token');

export const getUsuarioLogado = () => localStorage.getItem('usuarioLogado');

export const estaLogado = () => !!getToken();

export const salvarSessao = (token, email) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuarioLogado', email);
};

export const sair = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuarioLogado');
};

// Faz a requisicao pro backend ja mandando o token de quem esta logado
// Se o token expirou (401), encerra a sessao
export const apiFetch = async (caminho, opcoes = {}) => {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const resposta = await fetch(`${API_URL}${caminho}`, { ...opcoes, headers });

    if (resposta.status === 401 && token) {
        sair();
    }

    const dados = await resposta.json().catch(() => ({}));
    return { ok: resposta.ok, status: resposta.status, dados };
};

// Mostra a data no formato brasileiro (2026-12-01 vira 01/12/2026)
export const formatarData = (data) => {
    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data || '');
    return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : data;
};
