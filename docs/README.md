# Documentação da nova implementação

Documentação Completa: To-Do List com Banco de DadosEsta documentação detalha a integração do projeto de API de To-Do List com um banco de dados MySQL. Em vez de armazenar as tarefas em um array na memória, agora usamos um banco de dados persistente, garantindo que as informações não sejam perdidas quando o servidor for reiniciado.Passo 1: Configuração da Conexão (database/db.js)Este é o novo arquivo que gerencia a nossa conexão com o banco de dados. Ele usa a biblioteca mysql2/promise para criar um "pool de conexões", que é uma forma eficiente de gerenciar múltiplas conexões simultâneas.Arquivo: database/db.js// database/db.js
const mysql = require('mysql2/promise');


// Configuração da conexão com o banco de dados MySQL.
// NOTA: Em um projeto real, essas credenciais devem ser salvas em variáveis de ambiente.
const pool = mysql.createPool({
    host: 'localhost',      // O endereço do servidor do banco de dados (pode ser '127.0.0.1').
    user: 'root',           // O nome de usuário para acessar o banco.
    password: '',           // A senha do usuário.
    database: 'todolist_db', // O nome do banco de dados que será usado para o projeto.
    waitForConnections: true, // Se o pool deve esperar por uma conexão disponível.
    connectionLimit: 10,    // O número máximo de conexões simultâneas.
    queueLimit: 0
});


// Teste de conexão: tentamos pegar uma conexão para verificar se as credenciais estão corretas.
pool.getConnection()
    .then(connection => {
        console.log('Conexão com o banco de dados MySQL estabelecida!');
        connection.release(); // Libera a conexão para que ela possa ser usada novamente.
    })
    .catch(err => {
        console.error('Erro ao conectar ao banco de dados:', err);
    });

module.exports = pool; // Exporta o pool de conexões para que outras partes do código possam fazer queries.
O que ele faz:Importa mysql2/promise: Uma versão da biblioteca mysql2 que utiliza async/await, facilitando o trabalho com operações assíncronas.mysql.createPool(): Cria um "pool" de conexões. Isso significa que ele mantém várias conexões abertas, prontas para serem usadas, o que melhora a performance da sua aplicação.pool.getConnection(): É um teste simples para garantir que a API consegue se conectar ao banco de dados logo que o servidor é iniciado.Passo 2: O Servidor Principal (app.js)Este arquivo agora é o ponto de entrada da nossa aplicação e já está preparado para a integração.Arquivo: app.js// app.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors'); // Middleware para permitir requisições de outras origens.
const todoRoutes = require('./routes/todo');
require('./database/db'); // 1. Importa o arquivo de conexão. Apenas a importação já executa o código de conexão.

// Configuração do servidor Express
const app = express();
const PORT = 3000;

// Middleware para permitir que qualquer origem acesse a nossa API.
// Ideal para desenvolvimento local.
app.use(cors());

// Middleware para parsear o corpo das requisições no formato JSON.
app.use(bodyParser.json());

// As rotas de tarefa da API agora estão prontas para usar a conexão com o banco.
app.use('/api/todo', todoRoutes);

// Rota raiz da API.
app.get('/', (req, res) => {
    res.send('API de To-Do List está rodando!');
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
O que ele faz:require('./database/db');: Apenas a importação deste arquivo já inicia o processo de conexão. O pool é criado e o teste de conexão é realizado. Não precisamos de uma variável para ele aqui, pois o todo.js irá importá-lo diretamente.app.use(cors());: Adiciona o middleware CORS, permitindo que o frontend em um endereço diferente se comunique com o backend.Passo 3: Lógica das Rotas (routes/todo.js)Este arquivo sofreu a maior alteração. O código foi reescrito para substituir as operações em memória por operações de banco de dados.Arquivo: routes/todo.js// routes/todo.js
const express = require('express');
const router = express.Router();
const pool = require('../database/db'); // 1. Importa o pool de conexões do banco de dados.

// Rotas da API - agora usando o banco de dados

// GET /api/todo - Retorna todas as tarefas.
router.get('/', async (req, res) => {
    try {
        // Usa o 'pool' para executar a query SELECT. O resultado é assíncrono (async/await).
        const [rows] = await pool.query('SELECT * FROM todos');
        res.status(200).json(rows);
    } catch (err) {
        console.error('Erro ao listar tarefas:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// GET /api/todo/:id - Retorna uma única tarefa pelo ID.
router.get('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { // Validação simples para garantir que o ID é um número.
        return res.status(400).json({ error: 'ID inválido.' });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada.' });
        }
        
        res.status(200).json(rows[0]); // Retorna o primeiro item encontrado.
    } catch (err) {
        console.error('Erro ao buscar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// POST /api/todo - Cria uma nova tarefa.
router.post('/', async (req, res) => {
    const { title } = req.body;
    
    if (!title) {
        return res.status(400).json({ error: 'Título é obrigatório.' });
    }

    try {
        // Query INSERT para adicionar a tarefa ao banco de dados.
        const [result] = await pool.query('INSERT INTO todos (title, completed) VALUES (?, ?)', [title, false]);
        
        const newTodo = {
            id: result.insertId, // O banco de dados gera um ID automático para nós.
            title,
            completed: false
        };

        res.status(201).json(newTodo);
    } catch (err) {
        console.error('Erro ao criar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// PUT /api/todo/:id - Atualiza uma tarefa existente.
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID inválido.' });
    }
    const { title, completed } = req.body;
    
    try {
        // Query UPDATE para alterar os dados da tarefa.
        const [result] = await pool.query('UPDATE todos SET title = ?, completed = ? WHERE id = ?', [title, completed, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada.' });
        }

        res.status(200).json({ id, title, completed, message: 'Tarefa atualizada com sucesso.' });
    } catch (err) {
        console.error('Erro ao atualizar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// DELETE /api/todo/:id - Apaga uma tarefa.
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID inválido.' });
    }

    try {
        // Query DELETE para remover a tarefa.
        const [result] = await pool.query('DELETE FROM todos WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada.' });
        }
        
        res.status(204).send(); // Retorna status 204 (No Content), que indica sucesso na deleção.
    } catch (err) {
        console.error('Erro ao deletar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

module.exports = router;
O que ele faz:pool.query(): Esta é a principal mudança. Em vez de usar métodos como .find() e .splice() em um array, agora usamos pool.query() para executar comandos SQL diretamente no banco de dados.async/await: Todas as funções de rota foram marcadas com async, e as chamadas para o banco de dados usam await. Isso garante que o código "espere" a resposta do banco antes de continuar, evitando erros e comportamentos inesperados.Tratamento de erros: Adicionamos blocos try...catch para capturar possíveis erros de conexão ou de query com o banco, retornando uma resposta 500 (Erro Interno do Servidor) caso algo dê errado.Validação de ID: Incluímos uma validação para garantir que o ID passado na URL seja um número válido.Passo 4: O Comando SQL para Criar a TabelaPara que o projeto funcione, o banco de dados todolist_db deve ter uma tabela chamada todos.Comando SQL:CREATE DATABASE todolist_db;

USE todolist_db;

CREATE TABLE todos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN DEFAULT false
);
O que ele faz:CREATE DATABASE: Cria um novo banco de dados.USE: Seleciona o banco de dados que será usado.CREATE TABLE: Cria a tabela todos com três colunas:id: um número inteiro que é incrementado automaticamente. Ele serve como a chave primária da tabela.title: o título da tarefa, com um limite de 255 caracteres.completed: um valor booleano (true ou false) que indica se a tarefa foi concluída.