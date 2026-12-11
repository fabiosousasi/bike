<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'ok' => false,
        'message' => 'Método não permitido.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// 1. Verificação Honeypot (bloqueia bots sem atrapalhar humanos)
$honeypot = trim((string)($_POST['website'] ?? ''));
if ($honeypot !== '') {
    echo json_encode([
        'ok' => true,
        'message' => 'Mensagem recebida com sucesso!'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// 2. Sanitização e validação dos campos
$nome        = trim(strip_tags((string)($_POST['nome'] ?? '')));
$telefone    = trim(strip_tags((string)($_POST['telefone'] ?? '')));
$email       = trim((string)($_POST['email'] ?? ''));
$assunto     = trim(strip_tags((string)($_POST['assunto'] ?? '')));
$mensagem    = trim(strip_tags((string)($_POST['mensagem'] ?? '')));
$privacidade = (string)($_POST['privacidade'] ?? '');

if (mb_strlen($nome) < 2 || mb_strlen($nome) > 100) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => 'Por favor, informe seu nome completo.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if (mb_strlen($telefone) < 8 || mb_strlen($telefone) > 25) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => 'Informe um telefone ou WhatsApp válido.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 120) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => 'Informe um endereço de e-mail válido.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$assuntosPermitidos = [
    'Compra de Bike Aro 29',
    'Revisão e Oficina Mecânica',
    'Peças e Acessórios',
    'Dúvidas sobre Loja Online',
    'Outro assunto'
];

if (!in_array($assunto, $assuntosPermitidos, true)) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => 'Selecione um motivo de contato válido.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if (mb_strlen($mensagem) < 10 || mb_strlen($mensagem) > 1500) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => 'Escreva uma mensagem com pelo menos 10 caracteres.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($privacidade !== '1') {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'message' => 'Confirme a autorização de contato antes de enviar.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// 3. Proteção contra Email Header Injection
$emailSeguro = str_replace(["\r", "\n"], '', $email);
$nomeSeguro  = str_replace(["\r", "\n"], '', $nome);

// Configuração do destinatário (troque pelo e-mail real do domínio na Hostinger)
$destinatario = 'contato@bikeexemplo.com.br';
$remetente    = 'no-reply@' . ($_SERVER['HTTP_HOST'] ?? 'bikeexemplo.com.br');
$tituloEmail  = '=?UTF-8?B?' . base64_encode("[Site Bike] {$assunto} — {$nomeSeguro}") . '?=';

$corpo = "Novo contato recebido pelo site Bike:\n\n"
       . "Nome: {$nomeSeguro}\n"
       . "WhatsApp/Telefone: {$telefone}\n"
       . "E-mail: {$emailSeguro}\n"
       . "Assunto: {$assunto}\n\n"
       . "Mensagem:\n{$mensagem}\n\n"
       . "----------------------------------------\n"
       . "Enviado em: " . date('d/m/Y H:i:s') . "\n";

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    "From: Bike Site <{$remetente}>",
    "Reply-To: {$nomeSeguro} <{$emailSeguro}>",
    'X-Mailer: PHP/' . phpversion()
];

$enviado = @mail($destinatario, $tituloEmail, $corpo, implode("\r\n", $headers));

if (!$enviado) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Não foi possível enviar no momento. Se preferir, fale conosco direto pelo WhatsApp.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode([
    'ok' => true,
    'message' => 'Mensagem enviada com sucesso! Nossa equipe responderá em breve.'
], JSON_UNESCAPED_UNICODE);
