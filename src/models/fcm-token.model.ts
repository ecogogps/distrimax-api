// Interface for FCM Token model
export interface FCMToken {
  id?: number;
  user_id: number;
  token: string;
  device_type: 'android' | 'ios' | 'web';
  device_id?: string;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

// Interface for creating new FCM token
export interface CreateFCMTokenRequest {
  user_id: number;
  token: string;
  device_type: 'android' | 'ios' | 'web';
  device_id?: string;
}

// Interface for updating FCM token
export interface UpdateFCMTokenRequest {
  token?: string;
  is_active?: boolean;
  device_id?: string;
}