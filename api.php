<?php
header('Content-Type: application/json');
require 'db.php';

$action = $_GET['action'] ?? '';

if ($action === 'buscar_casa_dados') {
    $data = file_get_contents('php://input');

    $chromeVersion = rand(110, 135);
    $osStrings = [
        "Windows" => "Windows NT 10.0; Win64; x64",
        "macOS" => "Macintosh; Intel Mac OS X 10_15_7",
        "Linux" => "X11; Linux x86_64"
    ];
    $osName = array_rand($osStrings);
    $osString = $osStrings[$osName];
    $userAgent = "Mozilla/5.0 ($osString) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/$chromeVersion.0.0.0 Safari/537.36";

    $ch = curl_init('https://api.casadosdados.com.br/v5/public/cnpj/pesquisa');
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "accept: application/json",
        "content-type: application/json",
        "user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/$chromeVersion.0.0.0 Safari/537.36"
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($httpCode >= 200 && $httpCode < 300) {
        $resData = json_decode($response, true);
        
        if (isset($resData['cnpjs']) && is_array($resData['cnpjs'])) {
            $cnpjs = array_column($resData['cnpjs'], 'cnpj');
            if (count($cnpjs) > 0) {
                $placeholders = str_repeat('?,', count($cnpjs) - 1) . '?';
                $stmt = $pdo->prepare("SELECT cnpj, status FROM empresas WHERE cnpj IN ($placeholders)");
                $stmt->execute($cnpjs);
                $locais = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
                
                foreach ($resData['cnpjs'] as &$empresa) {
                    $empresa['status_local'] = $locais[$empresa['cnpj']] ?? 'Novo';
                }
            }
        }
        
        echo json_encode($resData);
    } else {
        http_response_code(max($httpCode, 400));
        echo json_encode(['error' => 'Falha ao buscar dados', 'details' => $response, 'curl_error' => $curlError, 'http_code' => $httpCode]);
    }
} elseif ($action === 'salvar_empresa') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $cnpj = $data['cnpj'] ?? '';
    $razao_social = $data['razao_social'] ?? '';
    $cnae = $data['cnae'] ?? '';
    $municipio = $data['municipio'] ?? '';
    $uf = $data['uf'] ?? '';
    $status = $data['status'] ?? 'Pendente';
    
    if (!$cnpj) {
        http_response_code(400);
        echo json_encode(['error' => 'CNPJ obrigatório']);
        exit;
    }

    $stmt = $pdo->prepare("INSERT OR REPLACE INTO empresas (cnpj, razao_social, cnae, municipio, uf, status) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$cnpj, $razao_social, $cnae, $municipio, $uf, $status]);
    
    echo json_encode(['success' => true]);
} elseif ($action === 'listar_empresas') {
    $stmt = $pdo->query("SELECT * FROM empresas ORDER BY id DESC");
    $empresas = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($empresas);
} elseif ($action === 'atualizar_status') {
    $data = json_decode(file_get_contents('php://input'), true);
    $cnpj = $data['cnpj'] ?? '';
    $status = $data['status'] ?? '';
    
    if ($cnpj && $status) {
        $stmt = $pdo->prepare("UPDATE empresas SET status = ? WHERE cnpj = ?");
        $stmt->execute([$status, $cnpj]);
        echo json_encode(['success' => true]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'CNPJ e status são obrigatórios']);
    }
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Ação não encontrada']);
}
?>
