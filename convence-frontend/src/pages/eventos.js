import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, estaLogado, formatarData } from '../auth';

// 1. Mudamos para "Eventos" (com 'E' maiúsculo)
const Eventos = () => {
  // Criamos os estados para guardar os dados do banco
  const [listaEventos, setListaEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const logado = estaLogado();

  // Faz a busca no seu servidor assim que a página carrega
  useEffect(() => {
    apiFetch('/consult')
      .then(({ dados }) => {
        setListaEventos(Array.isArray(dados) ? dados : []); // Guarda os eventos recebidos do banco (se vier erro, fica vazio)
        setCarregando(false);
      })
      .catch((erro) => {
        console.error("Erro ao buscar eventos:", erro);
        setCarregando(false);
      });
  }, []);

  // Inscreve ou cancela a inscricao no evento
  const handleInscricao = async (evento) => {
    try {
      const { ok, dados } = await apiFetch(`/eventos/${evento._id}/inscricao`, {
        method: evento.inscrito ? 'DELETE' : 'POST',
      });

      alert(dados.mensagem);

      if (ok) {
        // Atualiza so o evento que mudou na lista
        setListaEventos((lista) => lista.map((item) => (item._id === evento._id ? dados.evento : item)));
      }
    } catch (erro) {
      console.error("Erro na inscrição:", erro);
      alert('Não foi possível conectar ao servidor.');
    }
  };

  return (
    <div>
      <h1>Essa é a pagina de eventos!</h1>
      <p>Encontre os melhores eventos e participe!</p>

      {/* So quem esta logado pode cadastrar evento */}
      {logado ? (
        <Link to="/eventos/novo" className='botao-acao'>+ Cadastrar evento</Link>
      ) : (
        <p><Link to="/login">Faça login</Link> para se inscrever ou cadastrar eventos.</p>
      )}

      <hr />

      {/* Verifica se está carregando. Se sim, mostra a mensagem. Se não, mostra a lista */}
      {carregando ? (
        <p>Buscando os melhores eventos para você...</p>
      ) : (
        <div>
          {/* Se não vier nada do banco, avisa o usuário */}
          {listaEventos.length === 0 ? (
            <p>Nenhum evento encontrado no momento.</p>
          ) : (
            <div className='main'>
            <ul style={{ listStyle: 'none' }}>
              {/* Faz o "map" para imprimir cada evento do banco na tela */}
              {listaEventos.map((evento) => (
                <li key={evento._id} style={{ marginBottom: '20px' }}>
                  <div className='centro'>
                    <div style={{ margin: '10px' }}>
                      <strong>Nome:</strong> {evento.nome} <br />
                      <strong>Data:</strong> {formatarData(evento.data)} <br />
                      <strong>Descrição:</strong> {evento.descricao} <br />
                      <strong>Inscritos:</strong> {evento.totalInscritos}
                    </div>
                    {logado && (
                      <button type="button" className='botao-acao' onClick={() => handleInscricao(evento)}>
                        {evento.inscrito ? 'Cancelar inscrição' : 'Inscrever-se'}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Exportando também com 'E' maiúsculo
export default Eventos;
