// routes/todo.js
const express=  require('express');
const router = express.Router();

// Array em memória para armazenar as tarefas
// Agora, cada tarefa terá um 'userId' para saber a qual usuário ela pertence.
let todos = [];
let nextId = 1;

// GET - Retorna apenas as tarefas do usuário autenticado.
router.get('/', (req, res) => {
    // req.user foi adicionado pelo middleware de autenticação e contém o ID do usuário.
    const userId = req.user.id;
    // Filtra as tarefas para retornar apenas as do usuário atual.
    const userTodos = todos.filter(t => t.userId === userId);
    res.json(userTodos);
});

// GET - obter tarefa por ID
router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userId = req.user.id;

    const todo = todos.find(t => t.id === id && t.userId === userId);
    
    if (!todo) return res.status(404).json ({ error: 'Tarefa não encontrada ou não pertence a este usuário.'});
    res.json(todo);
});

// POST - cria uma nova tarefa para o usuário autenticado.
router.post('/', (req, res) => {
    const { title } = req.body;
    const userId = req.user.id;

    if (!title) return res.status(400).json({ error: 'Título é obrigatório' });

    const newTodo = {
        id: nextId++,
        userId: userId, // Associa a tarefa ao ID do usuário.
        title,
        completed: false
    };

    todos.push(newTodo);
    res.status(201).json(newTodo);
});

// PUT - atualizar uma tarefa
router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const { title, completed } = req.body;

    const todo = todos.find(t => t.id === id && t.userId === userId);
    if (!todo) return res.status(404).json({ error: 'Tarefa não encontrada ou não pertence a este usuário.' });

    if (title !== undefined) todo.title = title;
    if (completed !== undefined) todo.completed = completed;
    res.json(todo);
});


// DELETE - apagar uma tarefa
router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userId = req.user.id;

    const index = todos.findIndex(t => t.id === id && t.userId === userId);

    if (index === -1) return res.status(404).json({ error: 'Tarefa não encontrada ou não pertence a este usuário.' });

    todos.splice(index, 1);
    res.status(204).send();
});

module.exports = router;
