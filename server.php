<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respondJson(int $statusCode, array $response): void
{
    http_response_code($statusCode);
    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respondJson(405, ['success' => false, 'message' => 'Разрешён только POST-запрос.']);
}

$contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($contentType !== 'application/json') {
    respondJson(415, ['success' => false, 'message' => 'Ожидается JSON-запрос.']);
}

$requestBody = file_get_contents('php://input');
if ($requestBody === false) {
    respondJson(400, ['success' => false, 'message' => 'Не удалось прочитать запрос.']);
}

try {
    $payload = json_decode($requestBody, true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $exception) {
    respondJson(400, ['success' => false, 'message' => 'Некорректный JSON.']);
}

if (!is_array($payload)) {
    respondJson(400, ['success' => false, 'message' => 'Ожидается объект JSON.']);
}

$validFormIds = ['feedback1', 'feedback2', 'feedback3', 'feedback4', 'feedback5', 'feedback6'];
$formId = $payload['formId'] ?? null;
if (!is_string($formId) || !in_array($formId, $validFormIds, true)) {
    respondJson(422, ['success' => false, 'message' => 'Неизвестная форма.']);
}

if (($payload['consent'] ?? null) !== 'true') {
    respondJson(422, ['success' => false, 'message' => 'Необходимо согласие на обработку данных.']);
}

$phone = $payload['phone'] ?? null;
if (!is_string($phone) || !preg_match('/^\+7 \([0-9]{3}\) [0-9]{3}-[0-9]{2}-[0-9]{2}$/D', $phone)) {
    respondJson(422, ['success' => false, 'message' => 'Введите номер телефона полностью.']);
}

$nameIsRequired = in_array($formId, ['feedback2', 'feedback4', 'feedback5'], true);
if ($nameIsRequired && (!is_string($payload['name'] ?? null) || trim($payload['name']) === '')) {
    respondJson(422, ['success' => false, 'message' => 'Введите имя.']);
}

respondJson(200, [
    'success' => true,
    'message' => 'Данные получены тестовым обработчиком и не сохраняются.',
]);
