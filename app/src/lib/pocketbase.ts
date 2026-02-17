import PocketBase from 'pocketbase';

// URL de PocketBase (la cambiaremos cuando lo subamos a Fly.io)
const PB_URL = import.meta.env.VITE_POCKETBASE_URL || 'http://127.0.0.1:8090';

export const pb = new PocketBase(PB_URL);

// Tipos
export interface Player {
  id: string;
  user: string;
  nickname: string;
  full_name: string;
  description: string;
  photo: string;
  is_editing_blocked: boolean;
  created: string;
  updated: string;
}

export interface Video {
  id: string;
  player: string;
  title: string;
  description?: string;
  video_file: string;
  created: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  map_url: string;
  is_active: boolean;
}

// Auth helpers
export const isAuthenticated = () => pb.authStore.isValid;

export const getCurrentUser = () => pb.authStore.model;

export const isAdmin = () => {
  const user = pb.authStore.model;
  return user?.role === 'admin';
};

// File URL helper
export const getFileUrl = (record: any, filename: string) => {
  return pb.files.getUrl(record, filename);
};
