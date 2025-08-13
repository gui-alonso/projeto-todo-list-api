// app.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors'); // Importa o pacote CORS.
const todoRoutes = require('./routes/todo');
require('./database/db'); // 1. Importa o arquivo de conexão com o banco de dados.

// Configuração do servidor Express
const app = express();
const PORT = 3000;

// Middleware para permitir requisições de outras origens (desenvolvimento).
app.use(cors());

// Middleware para parsear JSON
app.use(bodyParser.json());

// Rotas da API
app.use('/api/todo', todoRoutes);

// Rota raiz
app.get('/', (req, res) => {
    res.send('API de To-Do List está rodando!');
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});