import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { estaLogado, getUsuarioLogado, sair } from '../auth';
import { useToast } from '../components/toast';

function Navbar(){
  useLocation(); // Atualiza a navbar quando muda de pagina (ex: depois do login)
  const navigate = useNavigate();
  const mostrarAviso = useToast();
  const logado = estaLogado();
  const inicial = (getUsuarioLogado() || '?').charAt(0).toUpperCase();

  const handleSair = () => {
    sair();
    mostrarAviso('Você saiu da sua conta.', 'info');
    navigate('/login');
  };

  return (
    <header className='navbar'>
      <div className='navbar-conteudo'>
        <Link to="/" className='marca'>
          <img src="/logo.png" alt="" />
          Convence
        </Link>

        <nav className='menu-links' aria-label="Menu principal">
          <NavLink to="/" end className="nav-link">Início</NavLink>
          <NavLink to="/eventos" className="nav-link">Eventos</NavLink>
          <NavLink to="/ingressos" className="nav-link">Ingressos</NavLink>
        </nav>

        <div className='navbar-conta'>
          {logado ? (
            <>
              <NavLink to="/perfil" className='avatar-mini' title="Meu perfil" aria-label="Meu perfil">{inicial}</NavLink>
              <button type="button" className='nav-sair' onClick={handleSair}>Sair</button>
            </>
          ) : (
            <Link to="/login" className='botao botao-claro botao-pequeno'>Entrar</Link>
          )}
        </div>
      </div>
    </header>
  );
};


export default Navbar;
