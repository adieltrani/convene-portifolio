import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, estaLogado } from '../auth';
import { useToast } from '../components/toast';

function NovoEvento() {
    const [nome, setNome] = useState('');
    const [data, setData] = useState('');
    const [descricao, setDescricao] = useState('');
    const [enviando, setEnviando] = useState(false);

    const navigate = useNavigate();
    const mostrarAviso = useToast();

    // Se nao estiver logado, manda pro login
    useEffect(() => {
        if (!estaLogado()) {
            navigate('/login');
        }
    }, [navigate]);

    const handleCadastrar = async (event) => {
    event.preventDefault();

    if (nome.trim() === '' || data === '' || descricao.trim() === '') {
        mostrarAviso('Preencha nome, data e descrição.', 'erro');
        return;
    }

    setEnviando(true);
    try {
        const { ok, status, dados } = await apiFetch('/eventos', {
            method: 'POST',
            body: JSON.stringify({ nome, data, descricao }),
        });

        if (ok) {
            mostrarAviso('Evento publicado!');
            navigate('/eventos');
        } else if (status === 401) {
            mostrarAviso('Sua sessão expirou. Entre de novo para continuar.', 'erro');
            navigate('/login');
        } else {
            mostrarAviso(dados.mensagem || 'Não foi possível publicar o evento.', 'erro');
        }
    } catch (error) {
        console.log('Erro de conexão com o servidor:', error);
        mostrarAviso('Sem conexão com o servidor. Tente de novo.', 'erro');
    }
    setEnviando(false);
    };


    return (
        <div className='pagina-formulario'>
            <form className='formulario-card' onSubmit={handleCadastrar} noValidate>
                <h1>Novo evento</h1>
                <p className='formulario-sub'>Depois de publicado, qualquer pessoa pode confirmar presença.</p>

                <div className='campo'>
                    <label htmlFor="nome">Nome do evento</label>
                    <input
                        type="text"
                        id="nome"
                        value={nome}
                        onChange={(event) => setNome(event.target.value)}
                    />
                </div>
                <div className='campo'>
                    <label htmlFor="data">Data</label>
                    <input
                        type="date"
                        id="data"
                        value={data}
                        onChange={(event) => setData(event.target.value)}
                    />
                </div>
                <div className='campo'>
                    <label htmlFor="descricao">Descrição</label>
                    <textarea
                        id="descricao"
                        rows="4"
                        placeholder="O que vai acontecer, onde e para quem é"
                        value={descricao}
                        onChange={(event) => setDescricao(event.target.value)}
                    />
                </div>

                <div className='formulario-acoes'>
                    <button type="button" className='botao botao-secundario' onClick={() => navigate('/eventos')}>Voltar</button>
                    <button type="submit" className='botao' disabled={enviando}>
                        {enviando ? 'Publicando...' : 'Publicar evento'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default NovoEvento;
