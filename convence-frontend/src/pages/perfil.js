import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, estaLogado, sair, formatarData } from '../auth';

function Perfil() {
    const [perfil, setPerfil] = useState(null);
    const [carregando, setCarregando] = useState(true);

    const navigate = useNavigate();

    // Busca os dados do usuario logado assim que a pagina carrega
    useEffect(() => {
        if (!estaLogado()) {
            navigate('/login');
            return;
        }

        apiFetch('/perfil')
            .then(({ ok, status, dados }) => {
                if (ok) {
                    setPerfil(dados);
                } else if (status === 401) {
                    alert('Sua sessão expirou, faça login novamente.');
                    navigate('/login');
                }
                setCarregando(false);
            })
            .catch((erro) => {
                console.error("Erro ao buscar perfil:", erro);
                setCarregando(false);
            });
    }, [navigate]);

    const handleCancelarInscricao = async (evento) => {
        const { ok, dados } = await apiFetch(`/eventos/${evento._id}/inscricao`, { method: 'DELETE' });
        alert(dados.mensagem);
        if (ok) {
            // Tira o evento da lista de inscricoes e atualiza o contador se o evento for meu
            setPerfil((atual) => ({
                ...atual,
                eventosInscritos: atual.eventosInscritos.filter((item) => item._id !== evento._id),
                eventosCriados: atual.eventosCriados.map((item) => (item._id === evento._id ? dados.evento : item)),
            }));
        }
    };

    const handleExcluirEvento = async (evento) => {
        if (!window.confirm(`Excluir o evento "${evento.nome}"?`)) {
            return;
        }
        const { ok, dados } = await apiFetch(`/eventos/${evento._id}`, { method: 'DELETE' });
        alert(dados.mensagem);
        if (ok) {
            // Tira o evento das duas listas
            setPerfil((atual) => ({
                ...atual,
                eventosCriados: atual.eventosCriados.filter((item) => item._id !== evento._id),
                eventosInscritos: atual.eventosInscritos.filter((item) => item._id !== evento._id),
            }));
        }
    };

    const handleSair = () => {
        sair();
        navigate('/login');
    };

    if (carregando) {
        return <p>Carregando seu perfil...</p>;
    }

    if (!perfil) {
        return <p>Não foi possível carregar o perfil.</p>;
    }

    return (
        <div className='main'>
            <div className='perfil'>

                <div className='centro'>
                    <h2>Meu Perfil</h2>
                    <p><strong>E-mail:</strong> {perfil.email}</p>
                    <p><strong>Membro desde:</strong> {new Date(perfil.membroDesde).toLocaleDateString('pt-BR')}</p>
                    <div>
                        <Link to="/eventos/novo" className='botao-acao'>+ Cadastrar evento</Link>
                        <button type="button" onClick={handleSair}>Sair</button>
                    </div>
                </div>

                <div className='centro'>
                    <h2>Minhas inscrições</h2>
                    {perfil.eventosInscritos.length === 0 ? (
                        <p>Você ainda não se inscreveu em nenhum evento. <Link to="/eventos">Ver eventos</Link></p>
                    ) : (
                        <ul className='lista-perfil'>
                            {perfil.eventosInscritos.map((evento) => (
                                <li key={evento._id}>
                                    <span><strong>{evento.nome}</strong><br />{formatarData(evento.data)}</span>
                                    <button type="button" onClick={() => handleCancelarInscricao(evento)}>Cancelar</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className='centro'>
                    <h2>Eventos que criei</h2>
                    {perfil.eventosCriados.length === 0 ? (
                        <p>Você ainda não cadastrou nenhum evento.</p>
                    ) : (
                        <ul className='lista-perfil'>
                            {perfil.eventosCriados.map((evento) => (
                                <li key={evento._id}>
                                    <span><strong>{evento.nome}</strong><br />{formatarData(evento.data)} - {evento.totalInscritos} {evento.totalInscritos === 1 ? 'inscrito' : 'inscritos'}</span>
                                    <button type="button" onClick={() => handleExcluirEvento(evento)}>Excluir</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

            </div>
        </div>
    );
}

export default Perfil;
