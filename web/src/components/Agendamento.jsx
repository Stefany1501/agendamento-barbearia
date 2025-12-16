import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const Agendamento = () => {
  const [servicos, setServicos] = useState([]);
  const [servicosSelecionados, setServicosSelecionados] = useState([]);
  const [mostrarListaServicos, setMostrarListaServicos] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    data: '',
    horario: ''
  });
  const servicosRef = useRef(null);

  useEffect(() => {
    // Busca os serviços do backend
    axios.get('http://localhost:3001/api/servicos')
      .then(res => setServicos(res.data))
      .catch(err => console.error("Erro ao carregar serviços", err));
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (servicosRef.current && !servicosRef.current.contains(event.target)) {
        setMostrarListaServicos(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const formatPhone = (val) => {
    return val.replace(/\D/g, "")
      .replace(/^(\d{2})(\d)/g, "($1) $2")
      .replace(/(\d)(\d{4})$/, "$1-$2");
  };

  const handlePhoneChange = (e) => {
    setFormData({ ...formData, telefone: formatPhone(e.target.value) });
  };

  const toggleServico = (servicoId) => {
    setServicosSelecionados(prev => {
      if (prev.includes(servicoId)) {
        return prev.filter(id => id !== servicoId);
      } else {
        return [...prev, servicoId];
      }
    });
  };

  const getServicosSelecionadosTexto = () => {
    if (servicosSelecionados.length === 0) {
      return "Escolha o(s) serviço(s)";
    }
    const selecionados = servicos.filter(s => servicosSelecionados.includes(s.id));
    return selecionados.map(s => s.nome).join(", ");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!formData.nome || !formData.telefone || servicosSelecionados.length === 0 || !formData.data || !formData.horario) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    try {
      const dadosEnvio = {
        ...formData,
        servicoId: servicosSelecionados[0] // Mantém compatibilidade com backend
      };
      await axios.post('http://localhost:3001/api/agendar', dadosEnvio);
      alert("Agendamento realizado com sucesso! O proprietário receberá na planilha.");
      setFormData({ nome: '', telefone: '', data: '', horario: '' });
      setServicosSelecionados([]);
    } catch (error) {
      if (error.response && error.response.status === 409) {
        alert("Desculpe, este horário não está disponível para o tempo de duração deste serviço.");
      } else {
        alert("Erro ao realizar agendamento.");
      }
    }
  };

  return (
    <div className="container">
      <div className="left-section">
        <div className="form-header">
          <span className="agendamento-label">agendamento</span>
          <div className="header-content">
            <div className="barber-pole">
              <div className="pole-red"></div>
              <div className="pole-white"></div>
              <div className="pole-blue"></div>
            </div>
            <span className="header-title">Didi Cabeleireiro</span>
          </div>
        </div>

        <div className="main-card">
          <h2>Agende seu horário</h2>
          <p className="subtitle">Preencha o formulário para garantir seu horário</p>

          <form className="form-box" onSubmit={handleSubmit}>
            <div className="input-group">
              <label>
                <span className="icon">👤</span> Nome
              </label>
              <input 
                type="text" 
                name="nome"
                placeholder="Ex: João" 
                className="input-field"
                value={formData.nome}
                onChange={handleChange}
              />
            </div>

            <div className="input-group">
              <label>
                <span className="icon">📞</span> Telefone
              </label>
              <input 
                type="tel" 
                name="telefone"
                placeholder="(00) 00000-0000" 
                className="input-field"
                maxLength="15"
                value={formData.telefone}
                onChange={handlePhoneChange}
              />
            </div>

            <div className="input-group servico-group" ref={servicosRef}>
              <label>
                <span className="icon">✂️</span> Serviço
              </label>
              <div 
                className="input-field servico-input"
                onClick={() => setMostrarListaServicos(!mostrarListaServicos)}
              >
                {getServicosSelecionadosTexto()}
                <span className="servico-indicator"></span>
              </div>
              {mostrarListaServicos && (
                <svg className="connection-line" viewBox="0 0 200 100" preserveAspectRatio="none">
                  <path 
                    d="M 0 50 Q 100 0 200 50" 
                    stroke="#4A90E2" 
                    strokeWidth="2" 
                    fill="none"
                    strokeDasharray="5,5"
                  />
                </svg>
              )}
            </div>

            <div className="input-group">
              <label>
                <span className="icon">📅</span> Data
              </label>
              <input 
                type="date" 
                name="data"
                className="input-field date-input"
                value={formData.data}
                onChange={handleChange}
                placeholder="dd/mm/aaaa"
              />
            </div>

            <div className="input-group">
              <label>
                <span className="icon">🕒</span> Horário
              </label>
              <input 
                type="time" 
                name="horario"
                className="input-field time-input"
                value={formData.horario}
                onChange={handleChange}
                min="09:00"
                max="19:00"
              />
            </div>

            <button type="submit" className="btn-agendar">Agendar</button>
          </form>

          <p className="footer-note">
            O pagamento será realizado no salão após o serviço
          </p>
        </div>
      </div>

      {mostrarListaServicos && (
        <div className="right-section" ref={servicosRef}>
          <div className="servicos-card">
            <div className="servicos-header">
              <span className="servicos-icon">📋</span>
              <span className="servicos-title">
                <span className="star-icon">⭐</span> Group 1
              </span>
            </div>
            <div className="servicos-list">
              {servicos.map(servico => (
                <div 
                  key={servico.id} 
                  className="servico-item"
                  onClick={() => toggleServico(servico.id)}
                >
                  <span className="servico-nome">{servico.nome}</span>
                  <span className="servico-preco">R${servico.preco}</span>
                  <input 
                    type="checkbox" 
                    checked={servicosSelecionados.includes(servico.id)}
                    onChange={() => toggleServico(servico.id)}
                    className="servico-checkbox"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Agendamento;