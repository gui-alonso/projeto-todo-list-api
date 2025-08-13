// database/db.js
const mysql = require('mysql2/promise');

// Configuração da conexão com o banco de dados MySQL.
// É uma boa prática usar variáveis de ambiente para estas credenciais em projetos reais.
const pool = mysql.createPool({
    host: 'localhost',      // Endereço do servidor do banco de dados.
    user: 'root',           // Nome de usuário para acesso ao banco de dados.
    password: '',           // Senha do usuário.
    database: 'todolist_db', // Nome do banco de dados que você irá usar.
    waitForConnections: true, // Aguarda uma conexão disponível antes de criar uma nova.
    connectionLimit: 10, // Limite de conexões simultâneas.
    queueLimit: 0 // Limite de conexões na fila.
});

// A linha abaixo é apenas para verificar se a conexão foi bem-sucedida.
// Ao iniciar o servidor, ela tentará se conectar e mostrar uma mensagem no console.
pool.getConnection()
    .then(connection => {
        console.log('Conexão com o banco de dados MySQL estabelecida!');
        connection.release(); // Libera a conexão para o pool.
    })
    .catch(err => {
        console.error('Erro ao conectar ao banco de dados:', err);
    });

module.exports = pool; // Exporta o 'pool' para que outras partes do seu projeto possam usar a conexão.
