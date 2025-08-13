// app.js
const express = require('express');
const bodyParser = require('body-parser');
const todoRoutes = require('./routes/todo');
const userRoutes = require('./routes/user');
const authenticateToken = require('./middleware/auth'); // Importa o middleware de autenticação.

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// A rota de usuários não precisa de proteção.
app.use('/api/user', userRoutes);

// ATENÇÃO: As rotas de To-Do agora USAM o middleware de autenticação!
// Isso significa que qualquer requisição para '/api/todo' vai passar pelo 'authenticateToken' primeiro.
app.use('/api/todo', authenticateToken, todoRoutes);

app.get('/', (req, res) => {
    res.send('API de To-Do List está rodando!');
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
