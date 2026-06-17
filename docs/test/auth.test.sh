#!/bin/bash

# Cargar utilidades de prueba
source "$(dirname "$0")/test-utils.sh" "$@"

print_info "=== PRUEBAS DE AUTENTICACIÓN Y USUARIOS ==="

# Registrar un nuevo usuario
register_user() {
  print_info "Registrando un nuevo usuario..."
  local data='{
    "email": "test@exa.com",
    "password": "admin123",
    "first_name": "Test",
    "last_name": "User",
    "phone": "1234567890"
  }'
  do_post "/api/auth/register" "$data"
}

# Iniciar sesión
login_user() {
  print_info "Iniciando sesión..."
  local data='{
    "email": "test@example.com",
    "password": "password123"
  }'
  do_post "/api/auth/login" "$data"
}

# Obtener el perfil del usuario
get_profile() {
  print_info "Obteniendo perfil..."
  do_get "/api/auth/profile" true
}

# Actualizar perfil
update_profile() {
  print_info "Actualizando perfil..."
  local data='{
    "first_name": "Updated",
    "last_name": "User",
    "phone": "9876543210"
  }'
  do_put "/api/profile" "$data" true
}

# Solicitar recuperación de contraseña
forgot_password() {
  print_info "Solicitando recuperación de contraseña..."
  local data='{
    "email": "test@example.com"
  }'
  do_post "/api/auth/forgot-password" "$data"
}

# Cerrar sesión
logout() {
  print_info "Cerrando sesión..."
  do_post "/api/auth/logout" "{}" true
}

# Ejecutar pruebas
main() {
  register_user
  login_user
  get_profile
  update_profile
  forgot_password
  logout

  print_success "Pruebas de autenticación completadas"
}

main
