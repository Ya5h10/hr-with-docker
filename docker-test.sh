#!/bin/bash

# ============================================
# Scoutly ATS - Docker Test Script
# ============================================

set -e

echo "🧪 Testing Scoutly ATS Docker Deployment..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Test function
test_endpoint() {
    local name=$1
    local url=$2
    local expected_code=${3:-200}
    
    echo -n "Testing $name... "
    
    http_code=$(curl -s -o /dev/null -w "%{http_code}" $url || echo "000")
    
    if [ "$http_code" -eq "$expected_code" ]; then
        echo -e "${GREEN}✓ PASS${NC} (HTTP $http_code)"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC} (Expected HTTP $expected_code, got $http_code)"
        ((FAILED++))
    fi
}

# Check if services are running
echo "1️⃣  Checking Docker Services..."
echo ""

if ! docker-compose ps | grep -q "Up"; then
    echo -e "${RED}✗ Services are not running!${NC}"
    echo "Start services with: ./docker-start.sh"
    exit 1
fi

docker-compose ps
echo ""

# Test Backend
echo "2️⃣  Testing Backend API..."
echo ""

test_endpoint "Health endpoint" "http://localhost:3000/health"
test_endpoint "Root endpoint" "http://localhost:3000/"
test_endpoint "Auth routes" "http://localhost:3000/api/auth/check" "401"

echo ""

# Test Frontend
echo "3️⃣  Testing Frontend..."
echo ""

test_endpoint "Frontend home" "http://localhost:3001"
test_endpoint "Frontend health" "http://localhost:3001/health"

echo ""

# Test Database Connection
echo "4️⃣  Testing Database..."
echo ""

if docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASS${NC} Database is ready"
    ((PASSED++))
else
    echo -e "${RED}✗ FAIL${NC} Database is not ready"
    ((FAILED++))
fi

# Check if tables exist
table_count=$(docker-compose exec -T postgres psql -U postgres -d scoutly -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | tr -d ' ')

if [ "$table_count" -gt 5 ]; then
    echo -e "${GREEN}✓ PASS${NC} Database has $table_count tables"
    ((PASSED++))
else
    echo -e "${RED}✗ FAIL${NC} Database has only $table_count tables (migrations might not have run)"
    ((FAILED++))
fi

echo ""

# Test Redis
echo "5️⃣  Testing Redis..."
echo ""

if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASS${NC} Redis is responding"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠ WARN${NC} Redis is not responding (optional service)"
fi

echo ""

# Test API Endpoints
echo "6️⃣  Testing API Endpoints..."
echo ""

# Test login endpoint
echo -n "Testing login endpoint... "
login_response=$(curl -s -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrongpassword"}' \
    -w "%{http_code}" -o /dev/null)

if [ "$login_response" -eq 401 ] || [ "$login_response" -eq 400 ]; then
    echo -e "${GREEN}✓ PASS${NC} (responds correctly to invalid credentials)"
    ((PASSED++))
else
    echo -e "${RED}✗ FAIL${NC} (unexpected response: $login_response)"
    ((FAILED++))
fi

echo ""

# Test CORS
echo "7️⃣  Testing CORS..."
echo ""

echo -n "Testing CORS headers... "
cors_header=$(curl -s -I http://localhost:3000/ | grep -i "access-control-allow" || echo "")

if [ ! -z "$cors_header" ]; then
    echo -e "${GREEN}✓ PASS${NC} (CORS headers present)"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠ WARN${NC} (CORS headers not detected)"
fi

echo ""

# Summary
echo "========================================="
echo "📊 Test Summary"
echo "========================================="
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo "========================================="

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All tests passed!${NC}"
    echo ""
    echo "🎉 Your Scoutly ATS is working correctly!"
    echo ""
    echo "Access your application:"
    echo "  Frontend: http://localhost:3001"
    echo "  Backend:  http://localhost:3000"
    exit 0
else
    echo -e "${RED}❌ Some tests failed${NC}"
    echo ""
    echo "Check logs with: docker-compose logs"
    exit 1
fi

