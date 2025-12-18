#!/bin/bash
# Edge Notes API 测试脚本

BASE_URL="http://localhost:3000"
TOKEN="edge-notes-secret-token"

echo "==================================="
echo "Edge Notes API 测试"
echo "==================================="
echo

# 测试 1: 创建公开笔记
echo "测试 1: 创建公开笔记"
echo "-----------------------------------"
curl -X POST "$BASE_URL/api/notes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"测试笔记","content":"这是一条测试笔记内容","is_public":true}'
echo
echo

# 测试 2: 创建私密笔记
echo "测试 2: 创建私密笔记"
echo "-----------------------------------"
curl -X POST "$BASE_URL/api/notes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"私密笔记","content":"这是一条私密笔记内容","is_public":false}'
echo
echo

# 测试 3: 列出所有笔记
echo "测试 3: 列出所有笔记"
echo "-----------------------------------"
curl "$BASE_URL/api/notes?token=$TOKEN"
echo
echo

# 测试 4: 搜索笔记
echo "测试 4: 搜索笔记（关键词：测试）"
echo "-----------------------------------"
curl "$BASE_URL/api/notes?keyword=测试&token=$TOKEN"
echo
echo

# 测试 5: 获取笔记详情（需要认证）
echo "测试 5: 获取笔记详情（ID: 1）"
echo "-----------------------------------"
curl "$BASE_URL/api/notes/1?token=$TOKEN"
echo
echo

# 测试 6: 尝试不带认证访问私密笔记（应该失败）
echo "测试 6: 不带认证访问私密笔记（应该返回 401）"
echo "-----------------------------------"
curl -i "$BASE_URL/api/notes/2"
echo
echo

echo "==================================="
echo "测试完成！"
echo "==================================="
