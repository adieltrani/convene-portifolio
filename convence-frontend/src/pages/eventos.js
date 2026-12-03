import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, estaLogado, ordenarPorData } from '../auth';
import { useToast } from '../components/toast';
import Ingresso from '../components/ingresso';
import { IconeBusca, IconeMais } from '../components/icones';

// 1. Mudamos para "Eventos" (com 'E' maiúsculo)
const Eventos = () => {
  // Criamos os estados para guardar os dados do banco
  const [listaEventos, setListaEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [processando, setProcessando] = useState(null); // id do evento com inscricao em andamento

  const logado = estaLogado();
  const navigate = useNavigate();
  const mostrarAviso = useToast();

  // Faz a busca no seu servidor assim que a página carrega
  useEffect(() => {
    apiFetch('/consult')
      .then(({ ok, dados }) => {
        setListaEventos(Array.isArray(dados) ? ordenarPorData(dados) : []); // Guarda os eventos recebidos do banco
        setErro(!ok);
        setCarregando(false);
      })
      .catch((falha) => {
        console.error("Erro ao buscar eventos:", falha);
        setErro(true);
        setCarregando(false);
      });
  }, []);

  // Inscreve ou cancela a inscricao no evento
  const handleInscricao = async (evento) => {
    setProcessando(evento._id);
    try {
      const { ok, status, dados } = await apiFetch(`/eventos/${evento._id}/inscricao`, {
        method: evento.inscrito ? 'DELETE' : 'POST',
      });

      if (ok) {
        // Atualiza so o evento que mudou na lista
        setListaEventos((lista) => lista.map((item) => (item._id === evento._id ? dados.evento : item)));
        mostrarAviso(evento.inscrito ? 'Inscrição cancelada.' : 'Presença confirmada! Seu ingresso está em Ingressos.');
      } else if (status === 401) {
        mostrarAviso('Sua sessão expirou. Entre de novo para continuar.', 'erro');
        navigate('/login');
      } else {
        mostrarAviso(dados.mensagem || 'Não foi possível concluir a inscrição.', 'erro');
      }
    } catch (falha) {
      console.error("Erro na inscrição:", falha);
      mostrarAviso('Sem conexão com o servidor. Tente de novo.', 'erro');
    }
    setProcessando(null);
  };

  // Aplica a busca e o filtro escolhido
  const termo = busca.trim().toLowerCase();
  const filtrados = listaEventos.filter((evento) => {
    if (filtro === 'inscritos' && !evento.inscrito) return false;
    if (filtro === 'meus' && !evento.souCriador) return false;
    if (!termo) return true;
    return `${evento.nome} ${evento.descricao}`.toLowerCase().includes(termo);
  });

  const filtros = [
    { id: 'todos', nome: 'Todos', total: listaEventos.length },
    { id: 'inscritos', nome: 'Minhas inscrições', total: listaEventos.filter((e) => e.inscrito).length },
    { id: 'meus', nome: 'Criados por mim', total: listaEventos.filter((e) => e.souCriador).length },
  ];

  return (
    <div className='pagina'>
      <header className='cabecalho-pagina'>
        <div>
          <h1>Eventos</h1>
          <p>Escolha um evento e confirme sua presença. O ingresso fica salvo na sua conta.</p>
        </div>
        <div className='acoes-cabecalho'>
          <label className='campo-busca'>
            <IconeBusca />
            <input
              type="search"
              placeholder="Buscar eventos"
              aria-label="Buscar eventos"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />
          </label>
          {logado && (
            <Link to="/eventos/novo" className='botao'><IconeMais /> Cadastrar evento</Link>
          )}
        </div>
      </header>

      {/* Quem nao esta logado ve um convite para entrar */}
      {!logado && (
        <div className='aviso-login'>
          <p>Entre na sua conta para confirmar presença ou publicar um evento.</p>
          <Link to="/login" className='botao botao-pequeno'>Entrar</Link>
        </div>
      )}

      {logado && !carregando && listaEventos.length > 0 && (
        <div className='filtros' role="group" aria-label="Filtrar eventos">
          {filtros.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filtro${filtro === item.id ? ' ativo' : ''}`}
              aria-pressed={filtro === item.id}
              onClick={() => setFiltro(item.id)}
            >
              {item.nome}<small>{item.total}</small>
            </button>
          ))}
        </div>
      )}

      {/* Verifica se está carregando. Se sim, mostra a mensagem. Se não, mostra a lista */}
      {carregando ? (
        <p className='carregando'>Carregando eventos...</p>
      ) : erro ? (
        <div className='estado-vazio'>
          <h2>Não foi possível carregar os eventos</h2>
          <p>Verifique sua conexão e tente de novo.</p>
          <button type="button" className='botao' onClick={() => window.location.reload()}>Tentar de novo</button>
        </div>
      ) : filtrados.length === 0 ? (
        <div className='estado-vazio'>
          {listaEventos.length === 0 ? (
            <>
              <h2>Nenhum evento publicado ainda</h2>
              <p>Que tal ser o primeiro a cadastrar um?</p>
              <Link to={logado ? '/eventos/novo' : '/login'} className='botao'>Cadastrar evento</Link>
            </>
          ) : (
            <>
              <h2>Nenhum evento encontrado</h2>
              <p>Tente outro termo de busca ou outro filtro.</p>
              <button type="button" className='botao botao-secundario' onClick={() => { setBusca(''); setFiltro('todos'); }}>Limpar busca</button>
            </>
          )}
        </div>
      ) : (
        <div className='grade-ingressos'>
          {/* Faz o "map" para imprimir cada evento do banco na tela */}
          {filtrados.map((evento) => (
            <Ingresso
              key={evento._id}
              evento={evento}
              acao={logado && (
                <button
                  type="button"
                  className={`botao botao-pequeno${evento.inscrito ? ' botao-confirmado' : ''}`}
                  disabled={processando === evento._id}
                  onClick={() => handleInscricao(evento)}
                >
                  {evento.inscrito ? 'Cancelar inscrição' : 'Inscrever-se'}
                </button>
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Exportando também com 'E' maiúsculo
export default Eventos;
