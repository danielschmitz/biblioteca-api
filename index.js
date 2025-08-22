// server.js
const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

// Configuração do servidor
server.use(middlewares);
server.use(jsonServer.bodyParser);

// Middleware de delay fixo de 1.5 segundos
server.use((req, res, next) => {
  setTimeout(next, 1500);
});

// Middleware personalizado para logs
server.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Middleware para validação de empréstimos
server.post('/emprestimos', (req, res, next) => {
  const emprestimo = req.body;
  const db = router.db;
  
  // Validações
  if (!emprestimo.livroId) {
    return res.status(400).json({ error: 'livroId é obrigatório' });
  }
  
  if (!emprestimo.usuarioId) {
    return res.status(400).json({ error: 'usuarioId é obrigatório' });
  }
  
  // Verificar se o livro existe
  const livro = db.get('livros').find({ id: emprestimo.livroId }).value();
  if (!livro) {
    return res.status(404).json({ error: 'Livro não encontrado' });
  }
  
  // Verificar se o livro está disponível
  if (!livro.disponivel) {
    return res.status(400).json({ error: 'Livro não está disponível para empréstimo' });
  }
  
  // Verificar se o usuário existe
  const usuario = db.get('usuarios').find({ id: emprestimo.usuarioId }).value();
  if (!usuario || !usuario.ativo) {
    return res.status(400).json({ error: 'Usuário não está ativo ou não existe' });
  }
  
  // Verificar se usuário já tem empréstimos em atraso
  const emprestimosUsuario = db.get('emprestimos')
    .filter({ usuarioId: emprestimo.usuarioId, status: 'Emprestado' })
    .value();
  
  const hoje = new Date();
  const temAtraso = emprestimosUsuario.some(emp => {
    const dataPrevista = new Date(emp.dataPrevistaDevolucao);
    return dataPrevista < hoje;
  });
  
  if (temAtraso) {
    return res.status(400).json({ error: 'Usuário possui empréstimos em atraso' });
  }
  
  // Definir data de empréstimo e devolução prevista (14 dias)
  if (!emprestimo.dataEmprestimo) {
    emprestimo.dataEmprestimo = new Date().toISOString();
  }
  
  if (!emprestimo.dataPrevistaDevolucao) {
    const dataPrevista = new Date(emprestimo.dataEmprestimo);
    dataPrevista.setDate(dataPrevista.getDate() + 14);
    emprestimo.dataPrevistaDevolucao = dataPrevista.toISOString();
  }
  
  emprestimo.status = 'Emprestado';
  emprestimo.multa = 0;
  
  next();
});

// Middleware para processar devoluções
server.patch('/emprestimos/:id/devolver', (req, res) => {
  const db = router.db;
  const emprestimoId = parseInt(req.params.id);
  const { observacoes } = req.body;
  
  const emprestimo = db.get('emprestimos').find({ id: emprestimoId }).value();
  
  if (!emprestimo) {
    return res.status(404).json({ error: 'Empréstimo não encontrado' });
  }
  
  if (emprestimo.status === 'Devolvido') {
    return res.status(400).json({ error: 'Empréstimo já foi devolvido' });
  }
  
  // Calcular multa se houver atraso
  const dataDevolucao = new Date();
  const dataPrevista = new Date(emprestimo.dataPrevistaDevolucao);
  let multa = 0;
  
  if (dataDevolucao > dataPrevista) {
    const diasAtraso = Math.ceil((dataDevolucao - dataPrevista) / (1000 * 60 * 60 * 24));
    multa = diasAtraso * 2; // R$ 2,00 por dia de atraso
  }
  
  // Atualizar empréstimo
  db.get('emprestimos')
    .find({ id: emprestimoId })
    .assign({
      status: 'Devolvido',
      dataDevolucao: dataDevolucao.toISOString(),
      multa: multa,
      observacoes: observacoes || emprestimo.observacoes
    })
    .write();
  
  // Atualizar disponibilidade do livro
  db.get('livros')
    .find({ id: emprestimo.livroId })
    .assign({ disponivel: true })
    .write();
  
  res.json({
    ...db.get('emprestimos').find({ id: emprestimoId }).value(),
    mensagem: `Devolução registrada com sucesso. ${multa > 0 ? `Multa: R$ ${multa.toFixed(2)}` : 'Sem multa'}`
  });
});

// Rota para renovar empréstimo
server.patch('/emprestimos/:id/renovar', (req, res) => {
  const db = router.db;
  const emprestimoId = parseInt(req.params.id);
  const { dias = 7 } = req.body;
  
  const emprestimo = db.get('emprestimos').find({ id: emprestimoId }).value();
  
  if (!emprestimo) {
    return res.status(404).json({ error: 'Empréstimo não encontrado' });
  }
  
  if (emprestimo.status !== 'Emprestado') {
    return res.status(400).json({ error: 'Só é possível renovar empréstimos ativos' });
  }
  
  // Verificar se há reservas para o livro
  const reservasAtivas = db.get('reservas')
    .filter({ livroId: emprestimo.livroId, status: 'Ativa' })
    .value();
  
  if (reservasAtivas.length > 0) {
    return res.status(400).json({ error: 'Não é possível renovar. Existem reservas para este livro.' });
  }
  
  // Calcular nova data de devolução
  const novaDataPrevista = new Date(emprestimo.dataPrevistaDevolucao);
  novaDataPrevista.setDate(novaDataPrevista.getDate() + parseInt(dias));
  
  // Atualizar empréstimo
  db.get('emprestimos')
    .find({ id: emprestimoId })
    .assign({
      dataPrevistaDevolucao: novaDataPrevista.toISOString(),
      observacoes: `Renovado por mais ${dias} dias. ${emprestimo.observacoes || ''}`
    })
    .write();
  
  res.json({
    ...db.get('emprestimos').find({ id: emprestimoId }).value(),
    mensagem: `Empréstimo renovado com sucesso. Nova data de devolução: ${novaDataPrevista.toLocaleDateString('pt-BR')}`
  });
});

// Rota para relatório de livros mais emprestados
server.get('/relatorios/livros-mais-emprestados', (req, res) => {
  const db = router.db;
  const { limit = 10 } = req.query;
  
  const emprestimos = db.get('emprestimos').value();
  const livros = db.get('livros').value();
  
  // Contar empréstimos por livro
  const contagem = {};
  emprestimos.forEach(emp => {
    if (!contagem[emp.livroId]) {
      contagem[emp.livroId] = 0;
    }
    contagem[emp.livroId]++;
  });
  
  // Criar array ordenado
  const livrosMaisEmprestados = Object.keys(contagem)
    .map(livroId => {
      const livro = livros.find(l => l.id === parseInt(livroId));
      return {
        livroId: parseInt(livroId),
        titulo: livro ? livro.titulo : 'Desconhecido',
        autor: livro ? livro.autor : 'Desconhecido',
        totalEmprestimos: contagem[livroId]
      };
    })
    .sort((a, b) => b.totalEmprestimos - a.totalEmprestimos)
    .slice(0, parseInt(limit));
  
  res.json(livrosMaisEmprestados);
});

// Rota para consultar disponibilidade de livro
server.get('/livros/:id/disponibilidade', (req, res) => {
  const db = router.db;
  const livroId = parseInt(req.params.id);
  
  const livro = db.get('livros').find({ id: livroId }).value();
  if (!livro) {
    return res.status(404).json({ error: 'Livro não encontrado' });
  }
  
  const emprestimosAtivos = db.get('emprestimos')
    .filter({ livroId: livroId, status: 'Emprestado' })
    .value();
  
  const reservasAtivas = db.get('reservas')
    .filter({ livroId: livroId, status: 'Ativa' })
    .value();
  
  const proximaDevolucao = emprestimosAtivos.length > 0 
    ? new Date(Math.min(...emprestimosAtivos.map(e => new Date(e.dataPrevistaDevolucao))))
    : null;
  
  res.json({
    disponivel: livro.disponivel,
    quantidadeEmprestimosAtivos: emprestimosAtivos.length,
    quantidadeReservasAtivas: reservasAtivas.length,
    proximaDevolucao: proximaDevolucao ? proximaDevolucao.toISOString() : null,
    estimativaDisponibilidade: proximaDevolucao ? 
      `Disponível em ${proximaDevolucao.toLocaleDateString('pt-BR')}` : 
      'Disponível imediatamente'
  });
});

// Middleware para atualizar disponibilidade do livro após empréstimo
server.use((req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(body) {
    if (req.method === 'POST' && req.url === '/emprestimos') {
      try {
        const emprestimo = JSON.parse(body);
        const db = router.db;
        
        // Marcar livro como indisponível
        db.get('livros')
          .find({ id: emprestimo.livroId })
          .assign({ disponivel: false, updatedAt: new Date().toISOString() })
          .write();
          
        // Cancelar reservas para este livro
        db.get('reservas')
          .filter({ livroId: emprestimo.livroId, status: 'Ativa' })
          .assign({ status: 'Cancelada' })
          .write();
          
      } catch (e) {
        console.error('Erro ao processar empréstimo:', e);
      }
    }
    
    originalSend.call(this, body);
  };
  
  next();
});

server.use(router);

const port = 3001;
server.listen(port, () => {
  console.log(`JSON Server da Biblioteca está rodando na porta ${port}`);
  console.log(`Endpoints principais:`);
  console.log(`  http://localhost:${port}/livros`);
  console.log(`  http://localhost:${port}/usuarios`);
  console.log(`  http://localhost:${port}/emprestimos`);
  console.log(`  http://localhost:${port}/reservas`);
  console.log(`Endpoints personalizados:`);
  console.log(`  http://localhost:${port}/relatorios/livros-mais-emprestados`);
  console.log(`  http://localhost:${port}/livros/:id/disponibilidade`);
  console.log(`  http://localhost:${port}/emprestimos/:id/devolver (PATCH)`);
  console.log(`  http://localhost:${port}/emprestimos/:id/renovar (PATCH)`);
});