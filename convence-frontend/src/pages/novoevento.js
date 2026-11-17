import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, estaLogado } from '../auth';

function NovoEvento() {
    const [nome, setNome] = useState('');
    const [data, setData] = useState('');
    const [descricao, setDescricao] = useState('');

    const navigate = useNavigate();

    // Se nao estiver logado, manda pro login
    useEffect(() => {
        if (!estaLogado()) {
            navigate('/login');
        }
    }, [navigate]);

    const handleCadastrar = async (event) => {
    event.preventDefault();

    try {
        if (nome === '' || data === '' || descricao === '') {
            alert('Por favor, preencha todos os campos.');
            return;
        }

        const { ok, status, dados } = await apiFetch('/eventos', {
            method: 'POST',
            body: JSON.stringify({ nome, data, descricao }),
        });

        alert(dados.mensagem)

        if (ok) {
            navigate('/eventos');
        } else if (status === 401) {
            navigate('/login'); // Sessao expirou
        }
    } catch (error) {
        console.log('Erro de conexão com o servidor:', error);
        alert('Não foi possível conectar ao servidor.');
    }
    };


    return (
        <div className='main'>
            <div className='centro'>
                <h2>Cadastrar Evento</h2>
                <label htmlFor="nome">Nome do evento:</label>
                <input
                    type="text"
                    id="nome"
                    value={nome}
                    onChange={(event) => setNome(event.target.value)}
                />
                <label htmlFor="data">Data:</label>
                <input
                    type="date"
                    id="data"
                    value={data}
                    onChange={(event) => setData(event.target.value)}
                />
                <label htmlFor="descricao">Descrição:</label>
                <textarea
                    id="descricao"
                    rows="4"
                    value={descricao}
                    onChange={(event) => setDescricao(event.target.value)}
                />
                <div>
                    <button type="button" onClick={() => navigate('/eventos')}>Voltar</button>
                    <button type="button" onClick={handleCadastrar}>Cadastrar</button>
                </div>
            </div>
        </div>
    );
}

export default NovoEvento;
