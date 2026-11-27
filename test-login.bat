@echo off
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"identifier\":\"almaghfirah@bpjsketenagakerjaan.go.id\",\"password\":\"admin123\"}"