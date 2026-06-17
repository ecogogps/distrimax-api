#!/bin/bash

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
    echo "  -s, --scripts   SQL scripts directory (default: ./database)"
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

# Create database if it doesn't exist
echo "Creating database $DB_NAME if it doesn't exist..."
$MYSQL_CMD -e "CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Change to the script directory
cd $SCRIPTS_DIR || { echo "Error: Could not change to directory $SCRIPTS_DIR"; exit 1; }

# Load the schema
echo "Loading database schema..."
$MYSQL_CMD $DB_NAME < load_orders_schema.sql

# Check if there was an error loading the schema
if [ $? -ne 0 ]; then
    echo "Error loading database schema."
    exit 1
fi

# Insert test data if test_data.sql exists
if [ -f test_data.sql ]; then
    echo "Loading test data..."
    $MYSQL_CMD $DB_NAME < test_data.sql
    
    # Check if there was an error loading test data
    if [ $? -ne 0 ]; then
        echo "Error loading test data."
        exit 1
    fi
fi

echo "Database setup completed successfully!"
echo "Database: $DB_NAME on $DB_HOST:$DB_PORT"
