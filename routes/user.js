// routes/users.js
const express = require('express');
const router = express.Router();

// Array em memória para armazenar os usuários.
// ATENÇÃO: Os dados aqui serão perdidos sempre que o servidor for reiniciado.
let users = [];
let nextUserId = 1; // Contador para atribuir um ID único a cada usuário.

// Rota POST /api/users/register
// Objetivo: Criar um novo usuário e adicioná-lo à nossa lista.
router.post('/register', (req, res) => {
    const { email, password } = req.body; // Extrai o email e a senha do corpo da requisição.

    // Validação básica: verifica se o email e a senha foram fornecidos.
    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios.' });
    }

    // Verifica se já existe um usuário com este email.
    const userExists = users.find(u => u.email === email);
    if (userExists) {
        return res.status(409).json({ error: 'Este email já está cadastrado.' });
    }

    // Cria um novo objeto de usuário.
    const newUser = {
        id: nextUserId++,
        email: email,
        password: password // Por enquanto, salvamos a senha em texto puro para simplificar o teste.
    };

    users.push(newUser); // Adiciona o novo usuário ao array.
    
    // Retorna uma resposta 201 (Created) com os dados do novo usuário (sem a senha).
    const userWithoutPassword = { id: newUser.id, email: newUser.email };
    res.status(201).json(userWithoutPassword);
});


// Rota POST /api/users/login
// Objetivo: Validar as credenciais do usuário.
router.post('/login', (req, res) => {
    const { email, password } = req.body; // Extrai o email e a senha do corpo da requisição.

    // Encontra o usuário na nossa lista com o email e a senha fornecidos.
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        // Se o usuário não for encontrado, retorna 401 (Unauthorized).
        return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    // Se o usuário for encontrado, o login é bem-sucedido.
    // Retorna uma resposta 200 (OK) com uma mensagem de sucesso.
    res.status(200).json({ message: 'Login bem-sucedido!', user: { id: user.id, email: user.email } });
});


module.exports = router;
