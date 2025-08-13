// routes/users.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); // Importa a biblioteca para criptografar senhas.
const jwt = require('jsonwebtoken'); // Importa a biblioteca para gerar e assinar tokens.
//const authenticateToken = require('../middleware/auth'); // Importa o middleware de autenticação.

// A CHAVE SECRETA que usamos para gerar e verificar o token.
const secretKey = 'sua_chave_secreta_muito_segura';

// Array em memória para armazenar os usuários.
// As senhas serão salvas criptografadas.
let users = [];
let nextUserId = 1;

// Rota POST /api/users/register
// Objetivo: Criptografar a senha e criar um novo usuário.
router.post('/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios.' });
    }

    const userExists = users.find(u => u.email === email);
    if (userExists) {
        return res.status(409).json({ error: 'Este email já está cadastrado.' });
    }

    try {
        // Gera um 'salt' (sequência aleatória) e criptografa a senha com ele.
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Cria o novo objeto de usuário com a senha criptografada.
        const newUser = {
            id: nextUserId++,
            email,
            password: hashedPassword // Salva a senha criptografada.
        };

        users.push(newUser);
        
        const userWithoutPassword = { id: newUser.id, email: newUser.email };
        res.status(201).json(userWithoutPassword);

    } catch (err) {
        console.error('Erro no cadastro:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});


// Rota POST /api/users/login
// Objetivo: Validar as credenciais e, se corretas, gerar um JWT.
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);

    if (!user) {
        return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    try {
        // Compara a senha enviada pelo cliente com a senha criptografada no nosso banco.
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ error: 'Credenciais inválidas.' });
        }

        // Se a senha for correta, criamos um payload para o token (informações do usuário).
        const payload = {
            id: user.id,
            email: user.email
        };

        // Geramos o token com o payload e a chave secreta. O token expira em 1 hora.
        const token = jwt.sign(payload, secretKey, { expiresIn: '1h' });

        // Retornamos o token na resposta.
        res.status(200).json({ message: 'Login bem-sucedido!', token });

    } catch (err) {
        console.error('Erro no login:', err);
        res.status(500).json({ error: 'Erro interno do servidor.' });
    }
});


module.exports = router;
