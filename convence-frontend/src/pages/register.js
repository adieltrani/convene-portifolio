import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../auth';
import { useToast } from '../components/toast';

function Register() {
    const [senha, setsenha] = useState('');
    const [confirmsenha, setconfirmsenha] = useState('');
    const [email, setEmail] = useState('');
    const [enviando, setEnviando] = useState(false);

    const navigate = useNavigate();
    const mostrarAviso = useToast();

    // Funções para atualizar os estados quando o valor dos inputs muda
    const handleEmailChange = (event) => {
        setEmail(event.target.value);
    };

    const handleSenhaChange = (event) => {
        setsenha(event.target.value);
    };

    const handleConfirmSenhaChange = (event) => {
        setconfirmsenha(event.target.value);
    };

    const handleRegistrar = async (event) => {
    event.preventDefault();

    if (email === '' || senha === '') {
        mostrarAviso('Preencha e-mail e senha.', 'erro');
        return;
    }
    if(!email.includes('@') || !email.includes('.')){
        mostrarAviso('Digite um e-mail válido.', 'erro');
        return;
    }
    if (confirmsenha !== senha) {
        mostrarAviso('As senhas não conferem.', 'erro');
        return;
    }

    setEnviando(true);
    try {
        const { ok, dados } = await apiFetch('/register', {
            method: 'POST',
            body: JSON.stringify({ email, senha }),
        });

        if(ok){
            mostrarAviso('Conta criada! Agora é só entrar.');
            navigate('/login');
        }
        else{
            mostrarAviso(dados.mensagem || 'Não foi possível criar a conta.', 'erro');
        }

    } catch (error) {
        console.log('Erro de conexão com o servidor:', error);
        mostrarAviso('Sem conexão com o servidor. Tente de novo.', 'erro');
    }
    setEnviando(false);
    };


    return (
        <div className='pagina-formulario'>
            <form className='formulario-card' onSubmit={handleRegistrar} noValidate>
                <h1>Criar conta</h1>
                <p className='formulario-sub'>Confirme presença em eventos e publique os seus.</p>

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
                        autoComplete="new-password"
                        value={senha}
                        onChange={handleSenhaChange}
                    />
                </div>
                <div className='campo'>
                    <label htmlFor="confirmsenha">Confirmar senha</label>
                    <input
                        type="password"
                        id="confirmsenha"
                        autoComplete="new-password"
                        value={confirmsenha}
                        onChange={handleConfirmSenhaChange}
                    />
                </div>

                <button type="submit" className='botao botao-bloco' disabled={enviando}>
                    {enviando ? 'Criando conta...' : 'Criar conta'}
                </button>

                <p className='formulario-rodape'>
                    Já tem conta? <Link to="/login">Entrar</Link>
                </p>
            </form>
        </div>
    );
}

export default Register;
