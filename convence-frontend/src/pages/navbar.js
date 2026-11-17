import { Link, useLocation, useNavigate } from 'react-router-dom';
import { estaLogado, sair } from '../auth';

function Navbar(){
  useLocation(); // Atualiza a navbar quando muda de pagina (ex: depois do login)
  const navigate = useNavigate();
  const logado = estaLogado();

  const handleSair = (event) => {
    event.preventDefault();
    sair();
    navigate('/login');
  };

  return (
    <header className='navbar'>
      <div> <img src="/logo.png" alt="Logo Convence" className='logo-nav'/></div>
      <div className='menu'>
        <h3>Convence</h3>
        <nav className='item-menu'>
          <Link to="/"  className="nav-link"><b>Home</b></Link>
          <Link to="/eventos"  className="nav-link"><b>Eventos</b></Link>
          <Link to="/ingresos"  className="nav-link"><b>Ingresos</b></Link>
          {logado ? (
            <>
              <Link to="/perfil"  className="nav-link"><b>Perfil</b></Link>
              <Link to="/login"  className="nav-link" onClick={handleSair}><b>Sair</b></Link>
            </>
          ) : (
            <Link to="/login"  className="nav-link"><b>Login</b></Link>
          )}
        </nav>
      </div>
    </header>
  );
};


export default Navbar;
