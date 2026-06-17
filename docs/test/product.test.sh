#!/bin/bash

# Cargar utilidades de prueba
source "$(dirname "$0")/test-utils.sh" "$@"

print_info "=== PRUEBAS DE PRODUCTOS ==="

# Variables para almacenar IDs
PRODUCT_ID=""
CATEGORY_ID="1"  # Asumimos que existe una categoría con ID 1

# Login de administrador (necesario para operaciones CRUD)
admin_login() {
  print_info "Iniciando sesión como administrador..."
  local data='{
    "email": "admin@example.com",
    "password": "admin123"
  }'
  do_post "/api/auth/login" "$data"
}

# Listar todos los productos
list_products() {
  print_info "Listando todos los productos..."
  do_get "/api/products" false
}

# Listar productos con filtros
list_filtered_products() {
  print_info "Listando productos con filtros..."
  do_get "/api/products?category_id=$CATEGORY_ID&sort=price&order=desc" false
}

# Buscar productos
search_products() {
  print_info "Buscando productos..."
  do_get "/api/products?search=test" false
}

# Crear un nuevo producto
create_product() {
  print_info "Creando nuevo producto..."
  local data='{
    "name": "Test Product",
    "description": "This is a test product created by the API test script",
    "price": 19.99,
    "stock": 100,
    "sku": "TEST-001",
    "category_id": '$CATEGORY_ID'
  }'
  do_post "/api/products" "$data" true
  
  # Extraer ID del producto creado
  local response=$(echo "${RESULT}" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
  if [ ! -z "$response" ]; then
    PRODUCT_ID=$response
    print_success "Producto creado con ID: $PRODUCT_ID"
  fi
}

# Obtener un producto por ID
get_product() {
  if [ -z "$PRODUCT_ID" ]; then
    print_error "No hay ID de producto disponible"
    return 1
  fi
  
  print_info "Obteniendo producto con ID $PRODUCT_ID..."
  do_get "/api/products/$PRODUCT_ID" false
}

# Actualizar un producto
update_product() {
  if [ -z "$PRODUCT_ID" ]; then
    print_error "No hay ID de producto disponible"
    return 1
  fi
  
  print_info "Actualizando producto con ID $PRODUCT_ID..."
  local data='{
    "name": "Updated Test Product",
    "description": "This product was updated by the API test script",
    "price": 24.99,
    "stock": 75,
    "category_id": '$CATEGORY_ID'
  }'
  do_put "/api/products/$PRODUCT_ID" "$data" true
}

# Actualizar el stock de un producto
update_stock() {
  if [ -z "$PRODUCT_ID" ]; then
    print_error "No hay ID de producto disponible"
    return 1
  fi
  
  print_info "Actualizando stock del producto con ID $PRODUCT_ID..."
  local data='{
    "quantity": 25
  }'
  local endpoint="/api/products/$PRODUCT_ID/stock"
  
  local cmd="curl -s -w \"%{http_code}\" -X PATCH \"$BASE_URL$endpoint\" \
    -H \"Content-Type: application/json\" \
    -H \"Authorization: Bearer $TOKEN\" \
    -d '$data'"
  
  local result=$(eval $cmd)
  
  # Extraer el código de estado y la respuesta
  local http_code="${result: -3}"
  local response="${result:0:${#result}-3}"
  
  display_response "$response" "$http_code"
}

# Eliminar un producto
delete_product() {
  if [ -z "$PRODUCT_ID" ]; then
    print_error "No hay ID de producto disponible"
    return 1
  fi
  
  print_info "Eliminando producto con ID $PRODUCT_ID..."
  do_delete "/api/products/$PRODUCT_ID" true
}

# Ejecutar pruebas
main() {
  # Primero listar productos sin autenticación
  list_products
  list_filtered_products
  search_products
  
  # Login como administrador para operaciones CRUD
  admin_login
  
  # Ejecutar pruebas CRUD
  create_product
  get_product
  update_product
  update_stock
  
  # Listar productos de nuevo para ver los cambios
  list_products
  
  # Eliminar el producto creado
  delete_product
  
  print_success "Pruebas de productos completadas"
}

main
