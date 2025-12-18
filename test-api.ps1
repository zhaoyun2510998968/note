# Edge Notes API 测试脚本 (PowerShell)

$BaseUrl = "http://localhost:3000"
$Token = "edge-notes-secret-token"

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Edge Notes API 测试" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# 测试 1: 创建公开笔记
Write-Host "测试 1: 创建公开笔记" -ForegroundColor Yellow
Write-Host "-----------------------------------"
$body = @{
    title = "测试笔记"
    content = "这是一条测试笔记内容"
    is_public = $true
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$BaseUrl/api/notes" -Method Post `
        -Headers @{ "Authorization" = "Bearer $Token"; "Content-Type" = "application/json" } `
        -Body $body
    Write-Host "✓ 成功创建公开笔记" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "✗ 失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试 2: 创建私密笔记
Write-Host "测试 2: 创建私密笔记" -ForegroundColor Yellow
Write-Host "-----------------------------------"
$body = @{
    title = "私密笔记"
    content = "这是一条私密笔记内容"
    is_public = $false
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$BaseUrl/api/notes" -Method Post `
        -Headers @{ "Authorization" = "Bearer $Token"; "Content-Type" = "application/json" } `
        -Body $body
    Write-Host "✓ 成功创建私密笔记" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "✗ 失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试 3: 列出所有笔记
Write-Host "测试 3: 列出所有笔记" -ForegroundColor Yellow
Write-Host "-----------------------------------"
try {
    $response = Invoke-RestMethod -Uri "$BaseUrl/api/notes?token=$Token"
    Write-Host "✓ 成功获取笔记列表，共 $($response.Count) 条" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "✗ 失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试 4: 搜索笔记
Write-Host "测试 4: 搜索笔记（关键词：测试）" -ForegroundColor Yellow
Write-Host "-----------------------------------"
try {
    $response = Invoke-RestMethod -Uri "$BaseUrl/api/notes?keyword=测试&token=$Token"
    Write-Host "✓ 搜索成功，找到 $($response.Count) 条" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "✗ 失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试 5: 获取笔记详情
Write-Host "测试 5: 获取笔记详情（ID: 1）" -ForegroundColor Yellow
Write-Host "-----------------------------------"
try {
    $response = Invoke-RestMethod -Uri "$BaseUrl/api/notes/1?token=$Token"
    Write-Host "✓ 成功获取笔记详情" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "✗ 失败: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "测试完成！" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "提示：" -ForegroundColor Yellow
Write-Host "1. 访问 http://localhost:3000 查看主页"
Write-Host "2. 访问 http://localhost:3000/notes 查看笔记列表"
Write-Host "3. 访问 http://localhost:3000/notes/create 创建笔记"
