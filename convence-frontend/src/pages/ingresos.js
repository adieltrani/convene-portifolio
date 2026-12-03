import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, estaLogado, ordenarPorData, codigoIngresso } from '../auth';
import { useToast } from '../components/toast';
import Ingresso from '../components/ingresso';


const Ingresos = () =>{
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const logado = estaLogado();
  const navigate = useNavigate();
  const mostrarAviso = useToast();

  // Os ingressos sao os eventos em que o usuario esta inscrito
  useEffect(() => {
    if (!logado) {
      setCarregando(false);
      return;
    }
    apiFetch('/perfil')
      .then(({ ok, status, dados }) => {
        if (ok) {
          setPerfil(dados);
        } else if (status === 401) {
          navigate('/login');
        }
        setCarregando(false);
      })
      .catch((erro) => {
        console.error("Erro ao buscar ingressos:", erro);
        setCarregando(false);
      });
  }, [logado, navigate]);

  const handleCancelar = async (evento) => {
    const { ok, dados } = await apiFetch(`/eventos/${evento._id}/inscricao`, { method: 'DELETE' });
    if (ok) {
      setPerfil((atual) => ({
        ...atual,
        eventosInscritos: atual.eventosInscritos.filter((item) => item._id !== evento._id),
      }));
      mostrarAviso('Inscrição cancelada.');
    } else {
      mostrarAviso(dados.mensagem || 'Não foi possível cancelar.', 'erro');
    }
  };

  const ingressos = perfil ? ordenarPorData(perfil.eventosInscritos) : [];

  return(
    <div className='pagina'>
      <header className='cabecalho-pagina'>
        <div>
          <h1>Meus ingressos</h1>
          <p>Cada evento em que você confirmou presença gera um ingresso com código.</p>
        </div>
      </header>

      {!logado ? (
        <div className='estado-vazio'>
          <h2>Entre para ver seus ingressos</h2>
          <p>Seus ingressos ficam salvos na sua conta.</p>
          <Link to="/login" className='botao'>Entrar</Link>
        </div>
      ) : carregando ? (
        <p className='carregando'>Carregando seus ingressos...</p>
      ) : ingressos.length === 0 ? (
        <div className='estado-vazio'>
          <h2>Você ainda não tem ingressos</h2>
          <p>Confirme presença em um evento e o ingresso aparece aqui.</p>
          <Link to="/eventos" className='botao'>Ver eventos</Link>
        </div>
      ) : (
        <div className='lista-ingressos'>
          {ingressos.map((evento) => (
            <Ingresso
              key={evento._id}
              evento={evento}
              acao={
                <button type="button" className='botao botao-texto botao-pequeno' onClick={() => handleCancelar(evento)}>
                  Cancelar inscrição
                </button>
              }
            >
              <dl className='ingresso-detalhes'>
                <div>
                  <dt>Titular</dt>
                  <dd>{perfil.email}</dd>
                </div>
                <div>
                  <dt>Código</dt>
                  <dd>{codigoIngresso(evento._id, perfil.email)}</dd>
                </div>
              </dl>
            </Ingresso>
          ))}
        </div>
      )}
    </div>
  );
}

export default Ingresos;
