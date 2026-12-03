import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, salvarSessao } from '../auth';
import { useToast } from '../components/toast';


function Login() {
    const [senha, setsenha] = useState('');
    const [email, setEmail] = useState('');
    const [enviando, setEnviando] = useState(false);

    const navigate = useNavigate();
    const mostrarAviso = useToast();

    const handleEmailChange = (event) => {
        setEmail(event.target.value);
    };

    const handleSenhaChange = (event) => {
        setsenha(event.target.value);
    };

    const handleLogin = async (event) => {
    event.preventDefault();

    if (email === '' || senha === '') {
        mostrarAviso('Preencha e-mail e senha.', 'erro');
        return;
    }
    if(!email.includes('@') || !email.includes('.')){
        mostrarAviso('Digite um e-mail válido.', 'erro');
        return;
    }

    setEnviando(true);
    try {
        const { ok, dados } = await apiFetch('/login', {
            method: 'POST',
            body: JSON.stringify({ email, senha }),
        });

        if (ok) {
            salvarSessao(dados.token, dados.email); // Guarda o token de quem esta logado
            mostrarAviso('Bem-vindo de volta!');
            navigate('/perfil');
        } else {
            mostrarAviso(dados.mensagem || 'E-mail ou senha incorretos.', 'erro');
            setsenha(''); // Limpa a senha para tentar de novo
        }
    } catch (error) {
        console.error('Erro de conexão com o servidor:', error);
        mostrarAviso('Sem conexão com o servidor. Tente de novo.', 'erro');
    }
    setEnviando(false);
    };


    return (
        <div className='pagina-formulario'>
            <form className='formulario-card' onSubmit={handleLogin} noValidate>
                <h1>Entrar</h1>
                <p className='formulario-sub'>Acesse seus ingressos e eventos.</p>

                <div className='campo'>
                    <label htmlFor="email">E-mail</label>
                    <input
                        type="email"
                        id="email"
                        autoComplete="email"
                        value={email}
                        onChange={handleEmailChange}
                    />
                </div>
                <div className='campo'>
                    <label htmlFor="senha">Senha</label>
                    <input
                        type="password"
                        id="senha"
                        autoComplete="current-password"
                        value={senha}
                        onChange={handleSenhaChange}
                    />
                </div>

                <button type="submit" className='botao botao-bloco' disabled={enviando}>
                    {enviando ? 'Entrando...' : 'Entrar'}
                </button>

                <p className='formulario-rodape'>
                    Ainda não tem conta? <Link to="/register">Criar conta</Link>
                </p>
            </form>
        </div>
    );
}

export default Login;
