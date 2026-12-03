import { partesData, formatarData, plural } from '../auth';
import { IconeCheck, IconePessoas } from './icones';

// Card de evento em formato de ingresso: canhoto com a data + corpo com as informacoes
function Ingresso({ evento, acao, children, inclinacao }) {
  const data = partesData(evento.data);
  const confirmado = evento.inscrito;

  return (
    <article
      className={`ingresso${confirmado ? ' confirmado' : ''}`}
      style={inclinacao ? { transform: `rotate(${inclinacao}deg)` } : undefined}
    >
      <div className='ingresso-canhoto'>
        {data ? (
          <>
            <span className='canhoto-dia'>{data.dia}</span>
            <span className='canhoto-mes'>{data.mes}</span>
          </>
        ) : (
          <span className='canhoto-mes'>a definir</span>
        )}
        {confirmado && (
          <span className='carimbo' title="Presença confirmada"><IconeCheck tamanho={16} /></span>
        )}
      </div>

      <div className='ingresso-corpo'>
        <h3>{evento.nome}</h3>
        {!data && evento.data && <p className='ingresso-data'>{formatarData(evento.data)}</p>}
        {evento.descricao && <p className='ingresso-descricao'>{evento.descricao}</p>}
        {children}
        <div className='ingresso-rodape'>
          <span className='ingresso-inscritos'>
            <IconePessoas tamanho={16} />
            {plural(evento.totalInscritos || 0, 'inscrito', 'inscritos')}
          </span>
          {acao}
        </div>
      </div>
    </article>
  );
}

export default Ingresso;
