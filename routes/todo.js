// routes/todo.js
const express = require('express');
const router = express.Router();
const pool = require('../database/db'); // 1. Importa o 'pool' de conexão com o banco de dados.

// Rotas da API - agora usando o banco de dados

// GET - Retorna todas as tarefas
// A função da rota agora é assíncrona (async) para permitir o uso de 'await'.
router.get('/', async (req, res) => {
    try {
        // Usa o pool para executar uma query SELECT.
        // O resultado vem em um array, onde o primeiro item ([rows]) são os dados.
        const [rows] = await pool.query('SELECT * FROM todos');
        res.status(200).json(rows);
    } catch (err) {
        console.error('Erro ao listar tarefas:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// GET - obter tarefa por ID
router.get('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID inválido.' });
    }
    
    try {
        const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
        
        // Se o array de resultados estiver vazio, a tarefa não foi encontrada.
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada.' });
        }
        
        res.status(200).json(rows[0]); // Retorna o primeiro (e único) resultado.
    } catch (err) {
        console.error('Erro ao buscar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// POST - cria uma nova tarefa
router.post('/', async (req, res) => {
    const { title } = req.body;
    
    if (!title) {
        return res.status(400).json({ error: 'Título é obrigatório.' });
    }

    try {
        // Executa uma query INSERT para adicionar a tarefa ao banco.
        // O segundo argumento ([title]) protege contra SQL injection.
        const [result] = await pool.query('INSERT INTO todos (title, completed) VALUES (?, ?)', [title, false]);
        
        const newTodo = {
            id: result.insertId, // Pega o ID gerado automaticamente pelo banco.
            title,
            completed: false
        };

        res.status(201).json(newTodo);
    } catch (err) {
        console.error('Erro ao criar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// PUT - atualizar uma tarefa
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID inválido.' });
    }
    const { title, completed } = req.body;
    
    // Validação básica para garantir que pelo menos um campo foi enviado.
    if (title === undefined && completed === undefined) {
        return res.status(400).json({ error: 'Nenhum campo para atualizar fornecido.' });
    }

    try {
        // Executa uma query UPDATE.
        // O 'WHERE' garante que apenas a tarefa com o ID correto será alterada.
        const [result] = await pool.query('UPDATE todos SET title = ?, completed = ? WHERE id = ?', [title, completed, id]);

        // Se nenhuma linha foi afetada, significa que a tarefa não existe.
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada.' });
        }

        res.status(200).json({ id, title, completed, message: 'Tarefa atualizada com sucesso.' });
    } catch (err) {
        console.error('Erro ao atualizar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

// DELETE - apagar uma tarefa
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: 'ID inválido.' });
    }

    try {
        // Executa uma query DELETE.
        const [result] = await pool.query('DELETE FROM todos WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada.' });
        }
        
        res.status(204).send(); // Retorna um status 204 (No Content) para indicar que a deleção foi bem-sucedida.
    } catch (err) {
        console.error('Erro ao deletar tarefa:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});

module.exports = router;