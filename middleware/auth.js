// middleware/auth.js

const jwt = require('jsonwebtoken');

// A CHAVE SECRETA que usamos para assinar e verificar o token.
// IMPORTANTÍSSIMO: Em produção, esta chave deve ser armazenada em uma variável de ambiente e não aqui!
const secretKey = 'sua_chave_secreta_muito_segura';

// Função middleware para proteger as rotas.
// O 'next' é a função que passará a requisição para a próxima etapa (a rota em si).
function authenticateToken(req, res, next) {
    // Tenta obter o token do cabeçalho 'Authorization'.
    // O formato esperado é "Bearer TOKEN_AQUI".
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Pega a segunda parte (o token).

    // Se não houver token, o acesso é negado.
    if (token == null) {
        return res.status(401).json({ error: 'Acesso não autorizado. Nenhum token fornecido.' });
    }

    // Verifica se o token é válido usando a chave secreta.
    jwt.verify(token, secretKey, (err, user) => {
        // Se houver um erro (token expirado, inválido, etc.), o acesso é negado.
        if (err) {
            return res.status(403).json({ error: 'Acesso negado. Token inválido.' });
        }
        // Se o token for válido, adicionamos os dados do usuário à requisição.
        // Assim, a rota pode saber qual usuário está fazendo o pedido.
        req.user = user;
        next(); // Chama a próxima função na cadeia de middleware/rotas.
    });
}

// Exporta o middleware para ser usado em outras rotas.
module.exports = authenticateToken;
