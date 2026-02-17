# Configuración de Supabase

Esta aplicación utiliza Supabase como backend para autenticación, base de datos y almacenamiento de videos.

## Pasos para configurar Supabase

### 1. Crear un proyecto en Supabase

1. Ve a https://supabase.com y crea una cuenta o inicia sesión
2. Crea un nuevo proyecto
3. Copia la "Project URL" y la "anon key" (Settings > API)
4. Crea un archivo `.env` en la raíz del proyecto basado en `.env.example`:
   ```
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
   ```

### 2. Crear las tablas en la base de datos

Ve al SQL Editor de Supabase y ejecuta:

```sql
-- Tabla de jugadores
CREATE TABLE players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  full_name TEXT NOT NULL,
  position TEXT NOT NULL,
  number INTEGER,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de videos
CREATE TABLE videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Políticas de seguridad (RLS)
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- Políticas para players
CREATE POLICY "Players are viewable by everyone" ON players
  FOR SELECT USING (true);

CREATE POLICY "Players can insert their own profile" ON players
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Players can update their own profile" ON players
  FOR UPDATE USING (auth.uid() = user_id);

-- Políticas para videos
CREATE POLICY "Videos are viewable by everyone" ON videos
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own videos" ON videos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own videos" ON videos
  FOR DELETE USING (auth.uid() = user_id);
```

### 3. Configurar el almacenamiento de videos

1. Ve a Storage en el dashboard de Supabase
2. Crea un nuevo bucket llamado `videos`
3. Configura las políticas del bucket:
   - Ve a "Policies" del bucket `videos`
   - Añade estas políticas:

```sql
-- Permitir lectura pública
CREATE POLICY "Videos are publicly accessible" ON storage.objects
  FOR SELECT USING (bucket_id = 'videos');

-- Permitir subida a usuarios autenticados
CREATE POLICY "Authenticated users can upload videos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'videos' AND 
    auth.role() = 'authenticated'
  );

-- Permitir borrado solo al dueño
CREATE POLICY "Users can delete their own videos" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'videos' AND 
    auth.uid() = owner
  );
```

### 4. Configurar triggers para crear perfil automáticamente

Para que se cree automáticamente el perfil de jugador cuando un usuario se registra:

```sql
-- Función para crear perfil de jugador
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.players (user_id, nickname, full_name, position)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'nickname',
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'position'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para ejecutar la función
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 5. Configurar autenticación por email

1. Ve a Authentication > Settings en Supabase
2. Asegúrate de que "Email provider" esté habilitado
3. Configura "Site URL" con la URL de tu app desplegada (o `http://localhost:5173` para desarrollo)
4. Opcional: Configura un template de email de confirmación personalizado

## ¡Listo!

Una vez completados estos pasos, tu aplicación debería funcionar correctamente con:
- ✅ Registro e inicio de sesión de usuarios
- ✅ Creación automática de perfiles de jugador
- ✅ Subida y visualización de videos
- ✅ Almacenamiento seguro de datos
