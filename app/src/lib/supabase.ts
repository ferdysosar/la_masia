import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Player = {
  id: string;
  user_id: string;
  nickname: string;
  full_name: string;
  position: string;
  number?: number;
  photo_url?: string;
  created_at: string;
};

export type Video = {
  id: string;
  player_id: string;
  user_id: string;
  title: string;
  description?: string;
  video_url: string;
  thumbnail_url?: string;
  created_at: string;
};
