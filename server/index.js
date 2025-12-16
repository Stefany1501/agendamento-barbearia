const express = require('express');
const cors = require('cors');
const ExcelJS = require('exceljs');
const { parse, addMinutes, isWithinInterval, format, isSameDay } = require('date-fns');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const FILE_PATH = './agendamentos.xlsx';

// Definição dos serviços baseada na imagem (Estimando tempos)
const SERVICOS = [
  { id: 1, nome: 'Corte navalhado e barba', preco: 45, duracao: 50 },
  { id: 2, nome: 'Corte e barba', preco: 40, duracao: 45 },
  { id: 3, nome: 'Corte na tesoura', preco: 25, duracao: 30 },
  { id: 4, nome: 'Degradê navalhado', preco: 25, duracao: 30 },
  { id: 5, nome: 'Degradê americano', preco: 25, duracao: 30 },
  { id: 6, nome: 'Degradê moicano', preco: 25, duracao: 30 },
  { id: 7, nome: 'Degradê normal', preco: 23, duracao: 30 },
  { id: 8, nome: 'Corte social', preco: 23, duracao: 25 },
  { id: 9, nome: 'Barba lenhador', preco: 20, duracao: 20 },
  { id: 10, nome: 'Barba normal', preco: 18, duracao: 15 },
];

// Inicializa a planilha se não existir
const initExcel = async () => {
  if (!fs.existsSync(FILE_PATH)) {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Agendamentos');
    sheet.columns = [
      { header: 'Nome', key: 'nome', width: 20 },
      { header: 'Telefone', key: 'telefone', width: 15 },
      { header: 'Serviço', key: 'servico', width: 25 },
      { header: 'Data', key: 'data', width: 12 },
      { header: 'Horário Início', key: 'horaInicio', width: 12 },
      { header: 'Horário Fim', key: 'horaFim', width: 12 },
    ];
    await workbook.xlsx.writeFile(FILE_PATH);
  }
};

initExcel();

// Rota para listar serviços
app.get('/api/servicos', (req, res) => {
  res.json(SERVICOS);
});

// Rota para verificar horários ocupados em uma data específica
app.get('/api/agendamentos/:data', async (req, res) => {
  const { data } = req.params;
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(FILE_PATH);
  const sheet = workbook.getWorksheet('Agendamentos');
  
  const agendamentosDoDia = [];

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Pula cabeçalho
    const rowDate = row.getCell(4).value; // Coluna Data
    if (rowDate === data) {
      agendamentosDoDia.push({
        inicio: row.getCell(5).value,
        fim: row.getCell(6).value
      });
    }
  });

  res.json(agendamentosDoDia);
});

// Rota para salvar agendamento
app.post('/api/agendar', async (req, res) => {
  const { nome, telefone, servicoId, data, horario } = req.body;
  
  // 1. Encontrar o serviço e sua duração
  const servicoObj = SERVICOS.find(s => s.id === parseInt(servicoId));
  if (!servicoObj) return res.status(400).json({ error: 'Serviço inválido' });

  // 2. Calcular horário de término
  // Formato esperado data: 'YYYY-MM-DD', horario: 'HH:mm'
  const dataHoraInicio = parse(`${data} ${horario}`, 'yyyy-MM-dd HH:mm', new Date());
  const dataHoraFim = addMinutes(dataHoraInicio, servicoObj.duracao);
  const horarioFimString = format(dataHoraFim, 'HH:mm');

  // 3. Verificar colisão na planilha
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(FILE_PATH);
  const sheet = workbook.getWorksheet('Agendamentos');

  let conflito = false;
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    
    const rowData = row.getCell(4).value;
    if (rowData !== data) return;

    const rowInicio = parse(`${data} ${row.getCell(5).value}`, 'yyyy-MM-dd HH:mm', new Date());
    const rowFim = parse(`${data} ${row.getCell(6).value}`, 'yyyy-MM-dd HH:mm', new Date());

    // Verifica sobreposição de intervalos
    // Se (NovoInicio < AntigoFim) E (NovoFim > AntigoInicio)
    if (dataHoraInicio < rowFim && dataHoraFim > rowInicio) {
      conflito = true;
    }
  });

  if (conflito) {
    return res.status(409).json({ error: 'Horário indisponível para este serviço.' });
  }

  // 4. Salvar na planilha
  sheet.addRow({
    nome,
    telefone,
    servico: servicoObj.nome,
    data,
    horaInicio: horario,
    horaFim: horarioFimString
  });

  await workbook.xlsx.writeFile(FILE_PATH);
  
  res.json({ success: true, message: 'Agendamento realizado com sucesso!' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});