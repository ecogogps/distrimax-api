export interface SyncMySqlConfig {
  id: number;
  name: string;
  host: string;
  port: number;
  user: string;
  password: string; // Encriptado
  database_name: string;
  table_name: string;
  is_active: boolean;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSyncMySqlConfigRequest {
  name: string;
  host: string;
  port?: number;
  user: string;
  password: string;
  database_name: string;
  table_name?: string;
}

export interface UpdateSyncMySqlConfigRequest {
  name?: string;
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database_name?: string;
  table_name?: string;
  is_active?: boolean;
}

export type SyncTaskType = 'query' | 'execute' | 'bulk_insert' | 'bulk_update';
export type SyncTaskStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface SyncTask {
  id: string; // UUID
  mysql_config_id: number;
  type: SyncTaskType;
  query_sql?: string;
  task_data?: any[];
  parameters?: any[];
  status: SyncTaskStatus;
  error_message?: string;
  rows_affected?: number;
  result_data?: any[];
  created_at: Date;
  executed_at?: Date;
  completed_at?: Date;
}

export interface CreateSyncTaskRequest {
  mysql_config_id: number;
  type: SyncTaskType;
  query_sql?: string;
  task_data?: any[];
  parameters?: any[];
}

export interface SyncTaskResult {
  task_id: string;
  success: boolean;
  error?: string;
  rows_affected?: number;
  data?: any[];
  executed_at: Date;
}

export type SyncScheduleType = 'products_full' | 'products_incremental' | 'stock_update' | 'custom_query';

export interface SyncSchedule {
  id: number;
  mysql_config_id: number;
  name: string;
  sync_type: SyncScheduleType;
  is_active: boolean;
  frequency_minutes: number;
  custom_query?: string;
  last_run_at?: Date;
  next_run_at?: Date;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSyncScheduleRequest {
  mysql_config_id: number;
  name: string;
  sync_type: SyncScheduleType;
  frequency_minutes?: number;
  custom_query?: string;
  is_active?: boolean;
}

export interface SyncTaskLog {
  id: number;
  task_id: string;
  mysql_config_id: number;
  schedule_id?: number;
  sync_type: string;
  operation_type: SyncTaskType;
  total_items: number;
  successful_items: number;
  failed_items: number;
  error_message?: string;
  started_at: Date;
  completed_at?: Date;
  duration_ms?: number;
}

// Modelos para el programa Go
export interface GoSyncTask {
  id: string;
  type: SyncTaskType;
  query?: string;
  data?: any[];
  parameters?: any[];
}

export interface GoTaskResult {
  task_id: string;
  success: boolean;
  error?: string;
  rows_affected?: number;
  data?: any[];
  executed_at: string; // ISO string
}