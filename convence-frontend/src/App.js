import Navbar from './pages/navbar';
import './App.css';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/home'; 
import Eventos from './pages/eventos'; 
import Ingresos from './pages/ingresos'; 
import Login from './pages/login'; 
import Register from './pages/register';
import Perfil from './pages/perfil';
import NovoEvento from './pages/novoevento';


function App() {
  return (
      <div>
        <Navbar />
        <Routes>
         <Route path="/" element={<Home />} />
         <Route path="/eventos" element={<Eventos />} />
         <Route path="/ingresos" element={<Ingresos />} />
         <Route path="/login" element={<Login />} />
         <Route path="/register" element={<Register/>}/>
         <Route path="/perfil" element={<Perfil />} />
         <Route path="/eventos/novo" element={<NovoEvento />} />
      </Routes>
      </div>
  );
}

export default App;