#!/bin/bash

# Valores predeterminados para host y puerto
DEFAULT_HOST="localhost"
DEFAULT_PORT="3000"

# Obtener host y puerto de los argumentos o usar valores predeterminados
HOST=${1:-$DEFAULT_HOST}
PORT=${2:-$DEFAULT_PORT}

# URL base para las solicitudes
BASE_URL="http://$HOST:$PORT"

# Token para pruebas autenticadas (se actualizará después del login)
TOKEN=""

# Función para imprimir mensajes informativos
print_info() {
  echo -e "\n\033[1;34m$1\033[0m"
}

# Función para imprimir mensajes de éxito
print_success() {
  echo -e "\033[1;32m$1\033[0m"
}

# Función para imprimir mensajes de error
print_error() {
  echo -e "\033[1;31m$1\033[0m"
}

# Función para mostrar la respuesta formateada
display_response() {
  local response="$1"
  local status="$2"
  
  echo "Estado HTTP: $status"
  echo "Respuesta:"
  echo "$response" | json_pp 2>/dev/null || echo "$response"
  echo "------------------------------------------------"
}

# Función para realizar petición GET
do_get() {
  local endpoint="$1"
  local auth=${2:-false}
  
  print_info "GET $BASE_URL$endpoint"
  
  local auth_header=""
  if [ "$auth" = true ] && [ ! -z "$TOKEN" ]; then
    auth_header="-H \"Authorization: Bearer $TOKEN\""
  fi
  
  local cmd="curl -s -w \"%{http_code}\" -X GET \"$BASE_URL$endpoint\" $auth_header"
  local result=$(eval $cmd)
  
  # Extraer el código de estado (últimos 3 caracteres)
  local http_code="${result: -3}"
  # Extraer la respuesta (todo excepto los últimos 3 caracteres)
  local response="${result:0:${#result}-3}"
  
  display_response "$response" "$http_code"
  
  if [[ $http_code -ge 200 && $http_code -lt 300 ]]; then
    return 0  # Éxito
  else
    return 1  # Error
  fi
}

# Función para realizar petición POST
do_post() {
  local endpoint="$1"
  local data="$2"
  local auth=${3:-false}
  
  print_info "POST $BASE_URL$endpoint"
  
  local auth_header=""
  if [ "$auth" = true ] && [ ! -z "$TOKEN" ]; then
    auth_header="-H \"Authorization: Bearer $TOKEN\""
  fi
  
  local cmd="curl -s -w \"%{http_code}\" -X POST \"$BASE_URL$endpoint\" \
    -H \"Content-Type: application/json\" $auth_header \
    -d '$data'"
  
  local result=$(eval $cmd)
  
  # Extraer el código de estado (últimos 3 caracteres)
  local http_code="${result: -3}"
  # Extraer la respuesta (todo excepto los últimos 3 caracteres)
  local response="${result:0:${#result}-3}"
  
  display_response "$response" "$http_code"
  
  if [[ $http_code -ge 200 && $http_code -lt 300 ]]; then
    # Intentar extraer token si la respuesta fue exitosa
    if [[ $endpoint == "/api/auth/login" || $endpoint == "/api/auth/register" ]]; then
      TOKEN=$(echo $response | grep -o '"token":"[^"]*"' | cut -d '"' -f 4)
      if [ ! -z "$TOKEN" ]; then
        print_success "Token obtenido y guardado para futuras peticiones"
      fi
    fi
    return 0  # Éxito
  else
    return 1  # Error
  fi
}

# Función para realizar petición PUT
do_put() {
  local endpoint="$1"
  local data="$2"
  local auth=${3:-true}
  
  print_info "PUT $BASE_URL$endpoint"
  
  local auth_header=""
  if [ "$auth" = true ] && [ ! -z "$TOKEN" ]; then
    auth_header="-H \"Authorization: Bearer $TOKEN\""
  fi
  
  local cmd="curl -s -w \"%{http_code}\" -X PUT \"$BASE_URL$endpoint\" \
    -H \"Content-Type: application/json\" $auth_header \
    -d '$data'"
  
  local result=$(eval $cmd)
  
  # Extraer el código de estado (últimos 3 caracteres)
  local http_code="${result: -3}"
  # Extraer la respuesta (todo excepto los últimos 3 caracteres)
  local response="${result:0:${#result}-3}"
  
  display_response "$response" "$http_code"
  
  if [[ $http_code -ge 200 && $http_code -lt 300 ]]; then
    return 0  # Éxito
  else
    return 1  # Error
  fi
}

# Función para realizar petición DELETE
do_delete() {
  local endpoint="$1"
  local auth=${2:-true}
  
  print_info "DELETE $BASE_URL$endpoint"
  
  local auth_header=""
  if [ "$auth" = true ] && [ ! -z "$TOKEN" ]; then
    auth_header="-H \"Authorization: Bearer $TOKEN\""
  fi
  
  local cmd="curl -s -w \"%{http_code}\" -X DELETE \"$BASE_URL$endpoint\" $auth_header"
  local result=$(eval $cmd)
  
  # Extraer el código de estado (últimos 3 caracteres)
  local http_code="${result: -3}"
  # Extraer la respuesta (todo excepto los últimos 3 caracteres)
  local response="${result:0:${#result}-3}"
  
  display_response "$response" "$http_code"
  
  if [[ $http_code -ge 200 && $http_code -lt 300 ]]; then
    return 0  # Éxito
  else
    return 1  # Error
  fi
}
