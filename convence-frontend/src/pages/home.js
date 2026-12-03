import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, estaLogado, ordenarPorData, ehFuturo } from '../auth';
import Ingresso from '../components/ingresso';


const Home = () =>{
  const [eventos, setEventos] = useState([]);
  const logado = estaLogado();

  // Busca os eventos para mostrar os proximos na home
  useEffect(() => {
    apiFetch('/consult')
      .then(({ dados }) => setEventos(Array.isArray(dados) ? dados : []))
      .catch((erro) => console.error("Erro ao buscar eventos:", erro));
  }, []);

  const ordenados = ordenarPorData(eventos);
  const futuros = ordenados.filter((evento) => ehFuturo(evento.data));
  const lista = futuros.length > 0 ? futuros : ordenados;
  const destaque = lista.slice(0, 2); // aparecem no topo
  const maisEventos = lista.slice(2, 5); // aparecem na secao de baixo, sem repetir

  return(
    <div className='pagina'>

      <section className='hero'>
        <div className='hero-texto'>
          <h1>Encontre o próximo evento e garanta seu lugar.</h1>
          <p>
            No Convence você descobre eventos, confirma presença em um clique e guarda
            todos os seus ingressos no mesmo lugar. Organizando algo? Publique seu evento
            e acompanhe quem vai.
          </p>
          <div className='hero-acoes'>
            <Link to="/eventos" className='botao'>Ver eventos</Link>
            {logado ? (
              <Link to="/eventos/novo" className='botao botao-secundario'>Cadastrar evento</Link>
            ) : (
              <Link to="/register" className='botao botao-secundario'>Criar conta</Link>
            )}
          </div>
        </div>

        <div className='pilha-ingressos'>
          {destaque.length > 0 ? (
            destaque.map((evento, i) => (
              <Ingresso key={evento._id} evento={evento} inclinacao={i === 0 ? -2 : 1.5} />
            ))
          ) : (
            <Ingresso
              evento={{ nome: 'Seu evento pode ser o primeiro', descricao: 'Cadastre um evento e ele aparece aqui para todo mundo.', totalInscritos: 0 }}
              inclinacao={-2}
            />
          )}
        </div>
      </section>

      <section className='passos' aria-label="Como funciona">
        <div className='passo'>
          <span className='passo-numero'>1</span>
          <h3>Escolha um evento</h3>
          <p>Veja o que está chegando, com data, descrição e quantas pessoas já confirmaram.</p>
        </div>
        <div className='passo'>
          <span className='passo-numero'>2</span>
          <h3>Confirme presença</h3>
          <p>Entre na sua conta e clique em "Inscrever-se". Mudou de ideia? Cancele quando quiser.</p>
        </div>
        <div className='passo'>
          <span className='passo-numero'>3</span>
          <h3>Guarde seu ingresso</h3>
          <p>Cada inscrição vira um ingresso com código, sempre à mão na página Ingressos.</p>
        </div>
      </section>

      {maisEventos.length > 0 && (
        <section>
          <div className='secao-titulo'>
            <h2>Mais eventos chegando</h2>
            <Link to="/eventos">Ver todos</Link>
          </div>
          <div className='grade-ingressos'>
            {maisEventos.map((evento) => (
              <Ingresso key={evento._id} evento={evento} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}

export default Home;
