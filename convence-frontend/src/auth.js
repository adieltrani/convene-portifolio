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

// ===== Datas =====

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// Entende "2026-12-05" (vindo do formulario) e "05/12/2026" (eventos antigos)
export const lerData = (data) => {
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data || '');
    if (iso) {
        return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    }
    const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data || '');
    if (br) {
        return new Date(Number(br[3]), Number(br[2]) - 1, Number(br[1]));
    }
    return null;
};

// Separa a data em dia e mes para o canhoto do ingresso
export const partesData = (data) => {
    const d = lerData(data);
    if (!d) {
        return null;
    }
    return { dia: String(d.getDate()).padStart(2, '0'), mes: MESES[d.getMonth()], ano: d.getFullYear() };
};

// Mostra a data no formato brasileiro (2026-12-05 vira 05/12/2026)
export const formatarData = (data) => {
    const d = lerData(data);
    return d ? d.toLocaleDateString('pt-BR') : data;
};

// Ordena os eventos pela data (sem data valida vai pro final)
export const ordenarPorData = (lista) => [...lista].sort((a, b) => {
    const da = lerData(a.data);
    const db = lerData(b.data);
    if (!da) return 1;
    if (!db) return -1;
    return da - db;
});

// Evento de hoje em diante
export const ehFuturo = (data) => {
    const d = lerData(data);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return !!d && d >= hoje;
};

// Codigo do ingresso: diferente para cada evento + pessoa (sempre o mesmo para a mesma inscricao)
export const codigoIngresso = (id, email = '') => {
    let hash = 5381;
    for (const letra of `${id}:${email}`) {
        hash = ((hash * 33) ^ letra.charCodeAt(0)) >>> 0;
    }
    return `CNV-${hash.toString(36).toUpperCase().padStart(7, '0').slice(-7)}`;
};

export const plural = (n, singular, pluralTexto) => `${n} ${n === 1 ? singular : pluralTexto}`;
