<?php
$dbFile = __DIR__ . '/banco.sqlite';
$pdo = new PDO('sqlite:' . $dbFile);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

// Criar tabela se não existir
$pdo->exec("CREATE TABLE IF NOT EXISTS empresas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cnpj TEXT UNIQUE,
    razao_social TEXT,
    cnae TEXT,
    municipio TEXT,
    uf TEXT,
    status TEXT DEFAULT 'Novo',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)");
?>
