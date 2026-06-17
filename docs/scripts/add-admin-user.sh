#!/bin/bash

# Script para agregar el usuario administrador a la base de datos

# Default values
DB_HOST="127.0.0.1"
DB_PORT="3306"
DB_USER="distrimaxuser"
DB_PASS="distrimaxpass"
DB_NAME="distrimax"
SCRIPTS_DIR="../database"

# Function to display usage information
show_usage() {
    echo "Usage: $0 [options]"
    echo "Options:"
    echo "  -h, --host      Database host (default: localhost)"
    echo "  -P, --port      Database port (default: 3306)"
    echo "  -u, --user      Database user (default: root)"
    echo "  -p, --password  Database password"
    echo "  -d, --database  Database name (default: distrimax)"
    echo "  -s, --scripts   SQL scripts directory (default: ../database)"
    echo "  --help          Show this help message"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--host)
            DB_HOST="$2"
            shift 2
            ;;
        -P|--port)
            DB_PORT="$2"
            shift 2
            ;;
        -u|--user)
            DB_USER="$2"
            shift 2
            ;;
        -p|--password)
            DB_PASS="$2"
            shift 2
            ;;
        -d|--database)
            DB_NAME="$2"
            shift 2
            ;;
        -s|--scripts)
            SCRIPTS_DIR="$2"
            shift 2
            ;;
        --help)
            show_usage
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Create MySQL connection command
if [ -z "$DB_PASS" ]; then
    MYSQL_CMD="mysql -h$DB_HOST -P$DB_PORT -u$DB_USER"
else
    MYSQL_CMD="mysql -h$DB_HOST -P$DB_PORT -u$DB_USER -p$DB_PASS"
fi

# Check if MySQL server is running
echo "Checking MySQL connection..."
if ! $MYSQL_CMD -e "SELECT 1" >/dev/null 2>&1; then
    echo "Error: Could not connect to MySQL server. Please check your connection parameters."
    exit 1
fi

# Check if the database exists
echo "Checking if database exists..."
if ! $MYSQL_CMD -e "USE $DB_NAME" >/dev/null 2>&1; then
    echo "Error: Database '$DB_NAME' does not exist. Please create it first."
    exit 1
fi

# Check if the roles and users tables exist
echo "Checking if necessary tables exist..."
if ! $MYSQL_CMD -e "DESCRIBE $DB_NAME.roles" >/dev/null 2>&1 || ! $MYSQL_CMD -e "DESCRIBE $DB_NAME.users" >/dev/null 2>&1; then
    echo "Error: Required tables don't exist. Please load the database schema first."
    exit 1
fi

# Load the admin user SQL file
echo "Adding admin user..."
$MYSQL_CMD $DB_NAME < "$SCRIPTS_DIR/admin_user.sql"

# Check if there was an error
if [ $? -ne 0 ]; then
    echo "Error adding admin user."
    exit 1
fi

echo "Admin user setup completed successfully!"
echo "Username: admin@distrimax.com"
echo "Password: admin123 (change this immediately in production)"
