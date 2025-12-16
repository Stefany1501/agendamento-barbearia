import axios from 'axios';

// Cria uma instância com a URL base do seu Back-end
const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

export const getServicos = () => {
  return api.get('/servicos');
};

export const criarAgendamento = (dados) => {
  return api.post('/agendar', dados);
};

export default api;