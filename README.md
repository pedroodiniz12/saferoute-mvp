# Ecossistema SafeRoute (MVP)

MVP de **segurança colaborativa em Recife, PE**. O usuário vê no mapa as ocorrências registradas pela comunidade (assaltos, furtos, iluminação precária, vandalismo etc.) e também pode cadastrar novas ocorrências.

> **Aviso:** todos os dados de Recife usados neste projeto são **fictícios e simulados**, criados apenas para fins de estudo e portfólio. Eles não representam ocorrências reais.

## Funcionalidades

- **Mapa interativo** de Recife com pinos coloridos por gravidade:
  - Verde: baixa
  - Amarelo: média
  - Vermelho: alta
- **3 cards de resumo** no topo: total de ocorrências, bairro com mais registros e tipo mais frequente.
- **Filtros** por bairro e por tipo de ocorrência.
- **Cadastro de nova ocorrência**: ao clicar no mapa, a latitude e a longitude são preenchidas automaticamente no formulário.
- **Layout responsivo**, que funciona no computador e no celular.

## Tecnologias usadas

- **HTML**: estrutura da página
- **CSS**: visual e responsividade
- **JavaScript**: lógica do site e comunicação com a API
- **Leaflet.js**: mapa interativo (carregado por CDN)
- **Node.js**: ambiente para rodar o servidor
- **Express**: criação do servidor e das rotas da API
- **data.json**: arquivo que guarda as ocorrências (funciona como um banco de dados simples)

## Estrutura de pastas

```text
saferoute-mvp/
├── backend/
│   ├── package.json
│   ├── data.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── README.md
```

## Rotas da API

O servidor (`backend/server.js`) roda na porta 3000 e oferece estas rotas:

| Método | Rota | O que faz |
|--------|------|-----------|
| GET | `/api/ocorrencias` | Lista todas as ocorrências |
| POST | `/api/ocorrencias` | Cadastra uma nova ocorrência e salva no `data.json` |
| GET | `/api/resumo` | Retorna o total, o bairro com mais registros e o tipo mais frequente |

Exemplo de corpo para o `POST /api/ocorrencias`:

```json
{
  "tipo": "Furto",
  "bairro": "Derby",
  "descricao": "Furto de celular em ponto de ônibus.",
  "latitude": -8.0561,
  "longitude": -34.8992,
  "data": "2026-12-10",
  "gravidade": "media"
}
```

Campos obrigatórios: `tipo`, `bairro`, `descricao`, `latitude` e `longitude`. A gravidade aceita `baixa`, `media` ou `alta`.

## Como rodar no seu computador

1. **Instale o Node.js** (versão LTS) em [nodejs.org](https://nodejs.org).
2. **Baixe ou clone** este repositório e abra a pasta `saferoute-mvp` no terminal.
3. **Entre na pasta do backend:**

   ```bash
   cd backend
   ```

4. **Instale as dependências** (só na primeira vez):

   ```bash
   npm install
   ```

5. **Inicie o servidor:**

   ```bash
   npm start
   ```

6. **Abra no navegador:** [http://localhost:3000](http://localhost:3000)

Para parar o servidor, pressione `Ctrl + C` no terminal.

> O mapa carrega imagens da internet (OpenStreetMap), então é preciso estar conectado.

## Autor

Projeto desenvolvido por *Pedro Henrique Diniz Souza da Costa*, estudante de Análise e Desenvolvimento de Sistemas (ADS), como parte do meu portfólio.
Este MVP é baseado em um projeto acadêmico idealizado em grupo na faculdade de ADS, tendo sido estruturado, finalizado e publicado individualmente por mim para fins de portfólio.
LinkedIn: [Conectar comigo no LinkedIn](https://www.linkedin.com/in/pedro-henrique-219379457/)
