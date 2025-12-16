import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Agendamento from './components/Agendamento';
import './App.css';

function App() {
  return (
    <Routes>
      {/* Rota principal que carrega o formulário */}
      <Route path="/" element={<Agendamento />} />
    </Routes>
  );
}

export default App;