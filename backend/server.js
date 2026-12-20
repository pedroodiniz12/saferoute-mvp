// ============================================================
// SafeRoute - Servidor (backend)
// Para rodar: npm install  e depois  npm start
// Depois abra: http://localhost:3000
// ============================================================

// 1. Importamos as ferramentas que vamos usar
const express = require('express'); // cria o servidor web
const fs = require('fs');           // lê e escreve arquivos
const path = require('path');       // monta caminhos de pastas

// 2. Criamos o servidor e definimos a porta
const app = express();
const PORTA = 3000;

// 3. Caminho do arquivo onde as ocorrências ficam guardadas
const ARQUIVO_DADOS = path.join(__dirname, 'data.json');

// 4. Permite que o servidor entenda dados enviados em formato JSON
app.use(express.json());

// 5. Serve os arquivos da pasta ../frontend (HTML, CSS, JS)
//    Assim, ao abrir http://localhost:3000, aparece o seu site.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- Funções auxiliares ----------

// Lê o data.json e devolve a lista de ocorrências
function lerOcorrencias() {
  const texto = fs.readFileSync(ARQUIVO_DADOS, 'utf-8');
  return JSON.parse(texto);
}

// Salva a lista de ocorrências de volta no data.json
function salvarOcorrencias(lista) {
  fs.writeFileSync(ARQUIVO_DADOS, JSON.stringify(lista, null, 2), 'utf-8');
}

// Descobre qual valor aparece mais vezes em uma lista
// Exemplo: ['A', 'B', 'A'] -> 'A'
function maisFrequente(valores) {
  const contagem = {};
  valores.forEach((valor) => {
    contagem[valor] = (contagem[valor] || 0) + 1;
  });

  let campeao = null;
  let maior = 0;
  for (const valor in contagem) {
    if (contagem[valor] > maior) {
      maior = contagem[valor];
      campeao = valor;
    }
  }
  return { valor: campeao, quantidade: maior };
}

// ---------- Rotas da API ----------

// GET /api/ocorrencias -> devolve todas as ocorrências
app.get('/api/ocorrencias', (req, res) => {
  const ocorrencias = lerOcorrencias();
  res.json(ocorrencias);
});

// POST /api/ocorrencias -> cadastra uma nova ocorrência
app.post('/api/ocorrencias', (req, res) => {
  const { tipo, bairro, descricao, latitude, longitude, data, gravidade } = req.body;

  // Verifica se os campos obrigatórios foram enviados
  if (!tipo || !bairro || !descricao || latitude === undefined || longitude === undefined) {
    return res.status(400).json({
      erro: 'Campos obrigatórios: tipo, bairro, descricao, latitude e longitude.'
    });
  }

  // Só aceita gravidade baixa, media ou alta (se vier outra, usa "media")
  const gravidadesValidas = ['baixa', 'media', 'alta'];
  const gravidadeFinal = gravidadesValidas.includes(gravidade) ? gravidade : 'media';

  const ocorrencias = lerOcorrencias();

  // Cria o novo id: maior id atual + 1
  const novoId = ocorrencias.length > 0
    ? Math.max(...ocorrencias.map((o) => o.id)) + 1
    : 1;

  // Monta a nova ocorrência
  const nova = {
    id: novoId,
    tipo,
    bairro,
    descricao,
    latitude: Number(latitude),
    longitude: Number(longitude),
    data: data || new Date().toISOString().slice(0, 10), // se não vier data, usa hoje
    gravidade: gravidadeFinal
  };

  // Adiciona na lista e salva no arquivo
  ocorrencias.push(nova);
  salvarOcorrencias(ocorrencias);

  // Responde com código 201 (criado) e a ocorrência nova
  res.status(201).json(nova);
});

// GET /api/resumo -> total, bairro com mais registros e tipo mais frequente
app.get('/api/resumo', (req, res) => {
  const ocorrencias = lerOcorrencias();

  const bairro = maisFrequente(ocorrencias.map((o) => o.bairro));
  const tipo = maisFrequente(ocorrencias.map((o) => o.tipo));

  res.json({
    total: ocorrencias.length,
    bairroMaisRegistros: bairro.valor,
    quantidadeNoBairro: bairro.quantidade,
    tipoMaisFrequente: tipo.valor,
    quantidadeDoTipo: tipo.quantidade
  });
});

// ---------- Inicia o servidor ----------
app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
