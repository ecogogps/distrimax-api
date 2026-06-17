#!/bin/bash

# Cargar utilidades de prueba
source "$(dirname "$0")/test-utils.sh" "$@"

print_info "=== PRUEBAS DE CATEGORÍAS ==="

# Variables para almacenar IDs
CATEGORY_ID=""

# Login de administrador (necesario para operaciones CRUD)
admin_login() {
  print_info "Iniciando sesión como administrador..."
  local data='{
    "email": "admin@example.com",
    "password": "admin123"
  }'
  do_post "/api/auth/login" "$data"
}

# Listar todas las categorías
list_categories() {
  print_info "Listando todas las categorías..."
  do_get "/api/categories" false
}

# Crear una nueva categoría
create_category() {
  print_info "Creando nueva categoría..."
  local data='{
    "name": "Test Category",
    "description": "This is a test category created by the API test script"
  }'
  do_post "/api/categories" "$data" true
  
  # Extraer ID de la categoría creada
  local response=$(echo "${RESULT}" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
  if [ ! -z "$response" ]; then
    CATEGORY_ID=$response
    print_success "Categoría creada con ID: $CATEGORY_ID"
  fi
}

# Obtener una categoría por ID
get_category() {
  if [ -z "$CATEGORY_ID" ]; then
    print_error "No hay ID de categoría disponible"
    return 1
  fi
  
  print_info "Obteniendo categoría con ID $CATEGORY_ID..."
  do_get "/api/categories/$CATEGORY_ID" false
}

# Actualizar una categoría
update_category() {
  if [ -z "$CATEGORY_ID" ]; then
    print_error "No hay ID de categoría disponible"
    return 1
  fi
  
  print_info "Actualizando categoría con ID $CATEGORY_ID..."
  local data='{
    "name": "Updated Test Category",
    "description": "This category was updated by the API test script"
  }'
  do_put "/api/categories/$CATEGORY_ID" "$data" true
}

# Eliminar una categoría
delete_category() {
  if [ -z "$CATEGORY_ID" ]; then
    print_error "No hay ID de categoría disponible"
    return 1
  fi
  
  print_info "Eliminando categoría con ID $CATEGORY_ID..."
  do_delete "/api/categories/$CATEGORY_ID" true
}

# Ejecutar pruebas
main() {
  # Primero listar categorías sin autenticación
  list_categories
  
  # Login como administrador para operaciones CRUD
  admin_login
  
  # Ejecutar pruebas CRUD
  create_category
  get_category
  update_category
  
  # Listar categorías de nuevo para ver los cambios
  list_categories
  
  # Eliminar la categoría creada
  delete_category
  
  print_success "Pruebas de categorías completadas"
}

main
