#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Testing Scoutly Backend API${NC}\n"

# Test 1: Health Check
echo -e "${YELLOW}1. Testing Health Check...${NC}"
HEALTH_RESPONSE=$(curl -s http://localhost:3000/health)
if [[ $HEALTH_RESPONSE == *"ok"* ]]; then
  echo -e "${GREEN}✓ Health check passed${NC}"
  echo "Response: $HEALTH_RESPONSE"
else
  echo -e "${RED}✗ Health check failed${NC}"
  echo "Response: $HEALTH_RESPONSE"
fi
echo ""

# Test 2: Register (without consultancyName)
echo -e "${YELLOW}2. Testing Registration (without consultancyName)...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "SecurePass123"
  }')

if [[ $REGISTER_RESPONSE == *"accessToken"* ]]; then
  echo -e "${GREEN}✓ Registration successful${NC}"
  echo "Response: $REGISTER_RESPONSE" | jq '.' 2>/dev/null || echo "$REGISTER_RESPONSE"
else
  echo -e "${RED}✗ Registration failed${NC}"
  echo "Response: $REGISTER_RESPONSE" | jq '.' 2>/dev/null || echo "$REGISTER_RESPONSE"
fi
echo ""

# Test 3: Register (with consultancyName)
echo -e "${YELLOW}3. Testing Registration (with consultancyName)...${NC}"
REGISTER_RESPONSE2=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "consultancyName": "Acme Recruiting"
  }')

if [[ $REGISTER_RESPONSE2 == *"accessToken"* ]]; then
  echo -e "${GREEN}✓ Registration with consultancy successful${NC}"
  echo "Response: $REGISTER_RESPONSE2" | jq '.' 2>/dev/null || echo "$REGISTER_RESPONSE2"
  
  # Extract token for next test
  TOKEN=$(echo $REGISTER_RESPONSE2 | jq -r '.tokens.accessToken' 2>/dev/null)
else
  echo -e "${RED}✗ Registration failed${NC}"
  echo "Response: $REGISTER_RESPONSE2" | jq '.' 2>/dev/null || echo "$REGISTER_RESPONSE2"
fi
echo ""

# Test 4: Login
echo -e "${YELLOW}4. Testing Login...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }')

if [[ $LOGIN_RESPONSE == *"accessToken"* ]]; then
  echo -e "${GREEN}✓ Login successful${NC}"
  echo "Response: $LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
  
  # Extract token
  TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.tokens.accessToken' 2>/dev/null)
else
  echo -e "${RED}✗ Login failed${NC}"
  echo "Response: $LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
fi
echo ""

# Test 5: Get Profile (Protected Route)
if [ ! -z "$TOKEN" ]; then
  echo -e "${YELLOW}5. Testing Get Profile (Protected)...${NC}"
  PROFILE_RESPONSE=$(curl -s http://localhost:3000/api/auth/me \
    -H "Authorization: Bearer $TOKEN")
  
  if [[ $PROFILE_RESPONSE == *"email"* ]]; then
    echo -e "${GREEN}✓ Get profile successful${NC}"
    echo "Response: $PROFILE_RESPONSE" | jq '.' 2>/dev/null || echo "$PROFILE_RESPONSE"
  else
    echo -e "${RED}✗ Get profile failed${NC}"
    echo "Response: $PROFILE_RESPONSE" | jq '.' 2>/dev/null || echo "$PROFILE_RESPONSE"
  fi
else
  echo -e "${YELLOW}5. Skipping profile test (no token)${NC}"
fi
echo ""

echo -e "${YELLOW}Testing Complete!${NC}"

