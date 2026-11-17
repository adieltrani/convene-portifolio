import { useState } from 'react';
import {useNavigate} from 'react-router-dom';
import { apiFetch, salvarSessao } from '../auth';


function Login() {
    const [senha, setsenha] = useState('');
    const [email, setEmail] = useState('');

    const handleEmailChange = (event) => {
        setEmail(event.target.value);
    };

    const handleSenhaChange = (event) => {
        setsenha(event.target.value);
    };

    const navigate = useNavigate();
    const handleRedirect = () =>{

        navigate('/register');
    };

    const handleLogin = async (event) => {
    event.preventDefault();

    try {
        if (email === '' || senha === '') {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        if(!email.includes('@') || !email.includes('.')){
            alert('Email Inválido!');
            return;
        }

        const { ok, dados } = await apiFetch('/login', {
            method: 'POST',
            body: JSON.stringify({ email, senha }),
        });

        alert(dados.mensagem)

        if (ok) {
            salvarSessao(dados.token, dados.email); // Guarda o token de quem esta logado
            navigate('/perfil');
        } else {
            setsenha(''); // Limpa a senha para tentar de novo
        }
    } catch (error) {
        console.error('Erro de conexão com o servidor:', error);
        alert('Não foi possível conectar ao servidor.');
    }
    };


    return (
        <div className='main'>
            <div className='centro'>
                <h2>Login</h2>
                <label htmlFor="email">E-mail:</label>
                <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={handleEmailChange}
                />
                <label htmlFor="senha">Senha: </label>
                <input
                    type="password"
                    id="senha"
                    value={senha}
                    onChange={handleSenhaChange}
                />
                <div>
                    <button type="button" onClick={handleLogin}>Entrar</button>
                    <button type="button" onClick={handleRedirect}>Registrar</button>
                </div>
            </div>
        </div>
    );
}

export default Login;
