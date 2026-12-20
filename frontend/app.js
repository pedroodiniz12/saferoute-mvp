// ============================================================
// SafeRoute - JavaScript do site
// Conversa com o backend usando caminhos relativos (/api/...)
// ============================================================

// ---------- 1. Criando o mapa ----------

// Cria o mapa dentro da div id="mapa", centralizado em Recife
const mapa = L.map('mapa').setView([-8.0578, -34.8829], 12);

// Camada com as imagens do mapa (OpenStreetMap)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap'
}).addTo(mapa);

// Grupo que guarda os pinos (facilita limpar e redesenhar)
const camadaPinos = L.layerGroup().addTo(mapa);

// Marcador temporário mostrado quando clicamos no mapa
let marcadorClique = null;

// ---------- 2. Variáveis e elementos da página ----------

let todasOcorrencias = []; // lista completa vinda do servidor

const selBairro = document.getElementById('filtro-bairro');
const selTipo = document.getElementById('filtro-tipo');
const formulario = document.getElementById('formulario');
const botaoEnviar = document.getElementById('botao-enviar');
const mensagem = document.getElementById('mensagem');

// Cor de cada gravidade
const CORES = {
  baixa: '#2e9e4f',
  media: '#f0a500',
  alta: '#d93025'
};

// ---------- 3. Funções auxiliares ----------

// Evita que textos digitados quebrem o HTML (segurança básica)
function limparTexto(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

// Mostra uma mensagem embaixo do formulário
function mostrarMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = tipo; // "ok" ou "erro"
}

// Preenche as caixas de filtro com os bairros e tipos existentes
function atualizarFiltros() {
  const bairroAtual = selBairro.value;
  const tipoAtual = selTipo.value;

  // Set remove repetidos; sort() coloca em ordem alfabética
  const bairros = [...new Set(todasOcorrencias.map((o) => o.bairro))].sort();
  const tipos = [...new Set(todasOcorrencias.map((o) => o.tipo))].sort();

  selBairro.innerHTML = '<option value="">Todos</option>';
  bairros.forEach((b) => {
    selBairro.innerHTML += `<option value="${limparTexto(b)}">${limparTexto(b)}</option>`;
  });

  selTipo.innerHTML = '<option value="">Todos</option>';
  tipos.forEach((t) => {
    selTipo.innerHTML += `<option value="${limparTexto(t)}">${limparTexto(t)}</option>`;
  });

  // Mantém o que o usuário já tinha escolhido
  selBairro.value = bairroAtual;
  selTipo.value = tipoAtual;
}

// ---------- 4. Desenhar os pinos no mapa ----------

function desenharPinos() {
  camadaPinos.clearLayers(); // apaga os pinos antigos

  // Aplica os filtros escolhidos
  const filtradas = todasOcorrencias.filter((o) => {
    const bairroOk = !selBairro.value || o.bairro === selBairro.value;
    const tipoOk = !selTipo.value || o.tipo === selTipo.value;
    return bairroOk && tipoOk;
  });

  // Cria um pino (círculo colorido) para cada ocorrência
  filtradas.forEach((o) => {
    const pino = L.circleMarker([o.latitude, o.longitude], {
      radius: 10,
      color: '#ffffff',
      weight: 2,
      fillColor: CORES[o.gravidade] || '#555',
      fillOpacity: 0.9
    });

    // Texto que aparece ao clicar no pino
    pino.bindPopup(
      `<strong>${limparTexto(o.tipo)}</strong><br>` +
      `${limparTexto(o.bairro)} - ${limparTexto(o.data)}<br>` +
      `Gravidade: ${limparTexto(o.gravidade)}<br>` +
      `${limparTexto(o.descricao)}`
    );

    pino.addTo(camadaPinos);
  });
}

// ---------- 5. Buscar dados no servidor ----------

// Busca as ocorrências e atualiza filtros e mapa
async function carregarOcorrencias() {
  try {
    const resposta = await fetch('/api/ocorrencias');
    if (!resposta.ok) throw new Error('Erro ao buscar ocorrências');
    todasOcorrencias = await resposta.json();
    atualizarFiltros();
    desenharPinos();
  } catch (erro) {
    mostrarMensagem('Não foi possível carregar as ocorrências.', 'erro');
    console.error(erro);
  }
}

// Busca o resumo e atualiza os 3 cards
async function carregarResumo() {
  try {
    const resposta = await fetch('/api/resumo');
    if (!resposta.ok) throw new Error('Erro ao buscar resumo');
    const resumo = await resposta.json();

    document.getElementById('card-total').textContent = resumo.total;
    document.getElementById('card-bairro').textContent =
      resumo.bairroMaisRegistros || '–';
    document.getElementById('card-tipo').textContent =
      resumo.tipoMaisFrequente || '–';
  } catch (erro) {
    console.error(erro);
  }
}

// ---------- 6. Eventos (o que acontece quando o usuário age) ----------

// Quando mudar um filtro, desenha os pinos de novo
selBairro.addEventListener('change', desenharPinos);
selTipo.addEventListener('change', desenharPinos);

// Clicar no mapa preenche latitude e longitude do formulário
mapa.on('click', (evento) => {
  const { lat, lng } = evento.latlng;
  document.getElementById('f-lat').value = lat.toFixed(5);
  document.getElementById('f-lng').value = lng.toFixed(5);

  if (marcadorClique) mapa.removeLayer(marcadorClique);
  marcadorClique = L.marker([lat, lng]).addTo(mapa);
});

// Enviar o formulário
formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault(); // impede a página de recarregar

  // Monta o objeto com os dados digitados
  const novaOcorrencia = {
    tipo: document.getElementById('f-tipo').value.trim(),
    bairro: document.getElementById('f-bairro').value.trim(),
    descricao: document.getElementById('f-descricao').value.trim(),
    gravidade: document.getElementById('f-gravidade').value,
    data: document.getElementById('f-data').value, // vazio = servidor usa hoje
    latitude: document.getElementById('f-lat').value,
    longitude: document.getElementById('f-lng').value
  };

  // Desativa o botão para evitar cliques repetidos
  botaoEnviar.disabled = true;
  mostrarMensagem('Enviando...', '');

  try {
    const resposta = await fetch('/api/ocorrencias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novaOcorrencia)
    });

    if (!resposta.ok) {
      const erro = await resposta.json();
      throw new Error(erro.erro || 'Erro ao enviar');
    }

    // Deu certo: limpa o formulário e atualiza tudo
    formulario.reset();
    if (marcadorClique) {
      mapa.removeLayer(marcadorClique);
      marcadorClique = null;
    }
    mostrarMensagem('Ocorrência registrada com sucesso!', 'ok');
    await carregarOcorrencias();
    await carregarResumo();
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  } finally {
    // Sempre reativa o botão, dando certo ou não
    botaoEnviar.disabled = false;
  }
});

// ---------- 7. Início ----------
// Quando a página abre, carrega os dados
carregarOcorrencias();
carregarResumo();
