#!/bin/bash

# Cargar utilidades de prueba
source "$(dirname "$0")/test-utils.sh" "$@"

print_info "=== PRUEBA DE AUTENTICACIÓN DE ADMINISTRADOR ==="

# Iniciar sesión como administrador
login_admin() {
  print_info "Iniciando sesión como administrador..."
  local data='{
    "email": "admin@distrimax.com",
    "password": "admin123"
  }'
  do_post "/api/auth/login" "$data"
}

# Ejecutar pruebas
main() {
  login_admin
  
  print_success "Prueba de autenticación de administrador completada"
}

main
