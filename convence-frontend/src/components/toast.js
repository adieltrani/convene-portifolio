import { createContext, useCallback, useContext, useState } from 'react';

// Avisos rapidos na tela (substituem o alert)
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([]);

  const mostrar = useCallback((mensagem, tipo = 'sucesso') => {
    const id = Date.now() + Math.random();
    setAvisos((lista) => [...lista, { id, mensagem, tipo }]);
    setTimeout(() => {
      setAvisos((lista) => lista.filter((aviso) => aviso.id !== id));
    }, 3500);
  }, []);

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      <div className='toasts' role="status" aria-live="polite">
        {avisos.map((aviso) => (
          <div key={aviso.id} className={`toast toast-${aviso.tipo}`}>{aviso.mensagem}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Uso: const mostrarAviso = useToast(); mostrarAviso('Salvo!', 'sucesso' | 'erro')
export const useToast = () => useContext(ToastContext);
