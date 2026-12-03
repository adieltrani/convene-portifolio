import Navbar from './pages/navbar';
import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/toast';
import Home from './pages/home';
import Eventos from './pages/eventos';
import Ingresos from './pages/ingresos';
import Login from './pages/login';
import Register from './pages/register';
import Perfil from './pages/perfil';
import NovoEvento from './pages/novoevento';


function App() {
  return (
    <ToastProvider>
      <Navbar />
      <main>
        <Routes>
         <Route path="/" element={<Home />} />
         <Route path="/eventos" element={<Eventos />} />
         <Route path="/eventos/novo" element={<NovoEvento />} />
         <Route path="/ingressos" element={<Ingresos />} />
         <Route path="/ingresos" element={<Navigate to="/ingressos" replace />} />
         <Route path="/login" element={<Login />} />
         <Route path="/register" element={<Register/>}/>
         <Route path="/perfil" element={<Perfil />} />
      </Routes>
      </main>
    </ToastProvider>
  );
}

export default App;
