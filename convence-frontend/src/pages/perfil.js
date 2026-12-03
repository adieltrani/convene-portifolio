import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, estaLogado, formatarData, partesData, ordenarPorData, plural } from '../auth';
import { useToast } from '../components/toast';
import { IconeMais } from '../components/icones';

// Canhoto pequeno com dia/mes, usado nas listas do perfil
function MiniCanhoto({ data, confirmado }) {
    const partes = partesData(data);
    return (
        <div className={`mini-canhoto${confirmado ? ' confirmado' : ''}`} aria-hidden="true">
            {partes ? (
                <>
                    <strong>{partes.dia}</strong>
                    <span>{partes.mes}</span>
                </>
            ) : (
                <span>--</span>
            )}
        </div>
    );
}

function Perfil() {
    const [perfil, setPerfil] = useState(null);
    const [carregando, setCarregando] = useState(true);

    const navigate = useNavigate();
    const mostrarAviso = useToast();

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
                    mostrarAviso('Sua sessão expirou. Entre de novo para continuar.', 'erro');
                    navigate('/login');
                }
                setCarregando(false);
            })
            .catch((erro) => {
                console.error("Erro ao buscar perfil:", erro);
                setCarregando(false);
            });
    }, [navigate, mostrarAviso]);

    const handleCancelarInscricao = async (evento) => {
        const { ok, dados } = await apiFetch(`/eventos/${evento._id}/inscricao`, { method: 'DELETE' });
        if (ok) {
            // Tira o evento da lista de inscricoes e atualiza o contador se o evento for meu
            setPerfil((atual) => ({
                ...atual,
                eventosInscritos: atual.eventosInscritos.filter((item) => item._id !== evento._id),
                eventosCriados: atual.eventosCriados.map((item) => (item._id === evento._id ? dados.evento : item)),
            }));
            mostrarAviso('Inscrição cancelada.');
        } else {
            mostrarAviso(dados.mensagem || 'Não foi possível cancelar.', 'erro');
        }
    };

    const handleExcluirEvento = async (evento) => {
        if (!window.confirm(`Excluir o evento "${evento.nome}"? Quem se inscreveu perde o ingresso.`)) {
            return;
        }
        const { ok, dados } = await apiFetch(`/eventos/${evento._id}`, { method: 'DELETE' });
        if (ok) {
            // Tira o evento das duas listas
            setPerfil((atual) => ({
                ...atual,
                eventosCriados: atual.eventosCriados.filter((item) => item._id !== evento._id),
                eventosInscritos: atual.eventosInscritos.filter((item) => item._id !== evento._id),
            }));
            mostrarAviso('Evento excluído.');
        } else {
            mostrarAviso(dados.mensagem || 'Não foi possível excluir.', 'erro');
        }
    };

    if (carregando) {
        return <div className='pagina'><p className='carregando'>Carregando seu perfil...</p></div>;
    }

    if (!perfil) {
        return (
            <div className='pagina'>
                <div className='estado-vazio'>
                    <h2>Não foi possível carregar o perfil</h2>
                    <p>Verifique sua conexão e tente de novo.</p>
                    <button type="button" className='botao' onClick={() => window.location.reload()}>Tentar de novo</button>
                </div>
            </div>
        );
    }

    const inscritos = ordenarPorData(perfil.eventosInscritos);
    const criados = ordenarPorData(perfil.eventosCriados);
    const pessoasNosMeusEventos = criados.reduce((soma, evento) => soma + (evento.totalInscritos || 0), 0);

    return (
        <div className='pagina'>

            <section className='perfil-topo'>
                <div className='avatar' aria-hidden="true">{perfil.email.charAt(0).toUpperCase()}</div>
                <div>
                    <h1>{perfil.email}</h1>
                    <p>No Convence desde {new Date(perfil.membroDesde).toLocaleDateString('pt-BR')}</p>
                </div>
                <div className='perfil-topo-acoes'>
                    <Link to="/eventos/novo" className='botao'><IconeMais /> Cadastrar evento</Link>
                </div>
                <div className='perfil-numeros'>
                    <div><strong>{inscritos.length}</strong><span>{inscritos.length === 1 ? 'inscrição' : 'inscrições'}</span></div>
                    <div><strong>{criados.length}</strong><span>{criados.length === 1 ? 'evento criado' : 'eventos criados'}</span></div>
                    <div><strong>{pessoasNosMeusEventos}</strong><span>{pessoasNosMeusEventos === 1 ? 'pessoa inscrita nos seus eventos' : 'pessoas inscritas nos seus eventos'}</span></div>
                </div>
            </section>

            <div className='perfil-colunas'>

                <section className='painel'>
                    <div className='painel-topo'>
                        <h2>Minhas inscrições</h2>
                        {inscritos.length > 0 && <Link to="/ingressos">Ver ingressos</Link>}
                    </div>
                    {inscritos.length === 0 ? (
                        <p className='painel-vazio'>Você ainda não confirmou presença em nenhum evento. <Link to="/eventos">Ver eventos</Link></p>
                    ) : (
                        inscritos.map((evento) => (
                            <div key={evento._id} className='linha-evento'>
                                <MiniCanhoto data={evento.data} confirmado />
                                <div>
                                    <h3>{evento.nome}</h3>
                                    <p>{formatarData(evento.data)}</p>
                                </div>
                                <button type="button" className='botao botao-texto botao-pequeno' onClick={() => handleCancelarInscricao(evento)}>Cancelar</button>
                            </div>
                        ))
                    )}
                </section>

                <section className='painel'>
                    <div className='painel-topo'>
                        <h2>Eventos que criei</h2>
                    </div>
                    {criados.length === 0 ? (
                        <p className='painel-vazio'>Você ainda não publicou nenhum evento. <Link to="/eventos/novo">Cadastrar o primeiro</Link></p>
                    ) : (
                        criados.map((evento) => (
                            <div key={evento._id} className='linha-evento'>
                                <MiniCanhoto data={evento.data} />
                                <div>
                                    <h3>{evento.nome}</h3>
                                    <p>{formatarData(evento.data)} - {plural(evento.totalInscritos || 0, 'inscrito', 'inscritos')}</p>
                                </div>
                                <button type="button" className='botao botao-texto botao-pequeno' onClick={() => handleExcluirEvento(evento)}>Excluir</button>
                            </div>
                        ))
                    )}
                </section>

            </div>
        </div>
    );
}

export default Perfil;
