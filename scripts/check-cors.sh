#!/bin/bash

# CORS Debug Script
# Run this to check if your backend CORS is configured correctly

API_URL="http://localhost:3000"
FRONTEND_URL="http://localhost:3001"

echo "🔍 Testing Backend CORS Configuration"
echo "======================================"
echo "Backend URL: $API_URL"
echo "Frontend URL: $FRONTEND_URL"
echo ""

# Test 1: Check OPTIONS preflight
echo "📋 Test 1: OPTIONS Preflight Request"
echo "------------------------------------"
curl -X OPTIONS "$API_URL/user-auth/login" \
  -H "Origin: $FRONTEND_URL" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -i -s | grep -E "(HTTP/|Access-Control|Allow)"

echo ""
echo ""

# Test 2: Check actual POST request
echo "📋 Test 2: POST Login Request"
echo "-----------------------------"
curl -X POST "$API_URL/user-auth/login" \
  -H "Origin: $FRONTEND_URL" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -c /tmp/cookies.txt \
  -i -s | grep -E "(HTTP/|Access-Control|Set-Cookie)"

echo ""
echo ""

# Test 3: Check GET with cookies
echo "📋 Test 3: GET /user-auth/me (with cookies)"
echo "--------------------------------------------"
curl -X GET "$API_URL/user-auth/me" \
  -H "Origin: $FRONTEND_URL" \
  -b /tmp/cookies.txt \
  -i -s | grep -E "(HTTP/|Access-Control|Cookie:)"

echo ""
echo ""

# Cleanup
rm -f /tmp/cookies.txt

echo "✅ CORS Check Complete"
echo ""
echo "Expected Results:"
echo "1. OPTIONS should return: Access-Control-Allow-Origin: $FRONTEND_URL"
echo "2. OPTIONS should return: Access-Control-Allow-Credentials: true"
echo "3. POST should return: Set-Cookie: access_token=..."
echo "4. GET should include cookies in request"
echo ""
echo "If any of these fail, check your backend CORS configuration!"
echo "See docs/BACKEND_CORS_CONFIG.md for details"
