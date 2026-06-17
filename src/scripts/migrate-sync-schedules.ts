import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../../.env') });

async function migrateSyncSchedules() {
  let connection: mysql.Connection | null = null;
  
  try {
    console.log('🚀 Starting sync_schedules migration...');
    
    // Create connection using environment variables
    console.log(`🔗 Connecting to MySQL at ${process.env.DB_HOST}:${process.env.DB_PORT} as ${process.env.DB_USER}`);
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'distrimax'
    });

    console.log('✅ Connected to database');

    // Check if column exists
    const [columnCheck] = await connection.execute(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'sync_schedules' 
      AND COLUMN_NAME = 'mysql_config_id'
      AND TABLE_SCHEMA = DATABASE()
    `);

    const columnExists = (columnCheck as any)[0].count > 0;

    if (!columnExists) {
      console.log('ℹ️  Column mysql_config_id does not exist. No migration needed.');
      return;
    }

    console.log('📋 Column mysql_config_id exists. Starting migration...');

    // Drop foreign key constraint if exists
    try {
      await connection.execute('ALTER TABLE sync_schedules DROP FOREIGN KEY sync_schedules_ibfk_1');
      console.log('✅ Foreign key constraint removed');
    } catch (error) {
      console.log('ℹ️  Foreign key constraint did not exist or already removed');
    }

    // Drop the column
    await connection.execute('ALTER TABLE sync_schedules DROP COLUMN mysql_config_id');
    console.log('✅ Column mysql_config_id removed successfully');

    // Also check and fix sync_tasks table
    const [taskColumnCheck] = await connection.execute(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'sync_tasks' 
      AND COLUMN_NAME = 'mysql_config_id'
      AND TABLE_SCHEMA = DATABASE()
    `);

    const taskColumnExists = (taskColumnCheck as any)[0].count > 0;

    if (taskColumnExists) {
      console.log('📋 Fixing sync_tasks table...');
      
      try {
        await connection.execute('ALTER TABLE sync_tasks DROP FOREIGN KEY sync_tasks_ibfk_1');
        console.log('✅ sync_tasks foreign key constraint removed');
      } catch (error) {
        console.log('ℹ️  sync_tasks foreign key constraint did not exist or already removed');
      }

      await connection.execute('ALTER TABLE sync_tasks DROP COLUMN mysql_config_id');
      console.log('✅ Column mysql_config_id removed from sync_tasks');
    }

    // Check sync_task_logs table
    const [logColumnCheck] = await connection.execute(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'sync_task_logs' 
      AND COLUMN_NAME = 'mysql_config_id'
      AND TABLE_SCHEMA = DATABASE()
    `);

    const logColumnExists = (logColumnCheck as any)[0].count > 0;

    if (logColumnExists) {
      console.log('📋 Fixing sync_task_logs table...');
      
      try {
        await connection.execute('ALTER TABLE sync_task_logs DROP FOREIGN KEY sync_task_logs_ibfk_2');
        console.log('✅ sync_task_logs foreign key constraint removed');
      } catch (error) {
        console.log('ℹ️  sync_task_logs foreign key constraint did not exist or already removed');
      }

      await connection.execute('ALTER TABLE sync_task_logs DROP COLUMN mysql_config_id');
      console.log('✅ Column mysql_config_id removed from sync_task_logs');
    }

    // Show final table structure
    const [tableStructure] = await connection.execute('DESCRIBE sync_schedules');
    console.log('\n📊 Final sync_schedules table structure:');
    console.table(tableStructure);

    console.log('\n🎉 Migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run migration
migrateSyncSchedules()
  .then(() => {
    console.log('✨ Migration script finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Migration script failed:', error);
    process.exit(1);
  });