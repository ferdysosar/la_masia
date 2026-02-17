import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, type Player, type Video } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, Upload, Video as VideoIcon, Play, Trash2, User, MapPin, LogOut } from 'lucide-react';

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [player, setPlayer] = useState<Player | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  
  // Upload form state
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchPlayerData();
  }, [user]);

  const fetchPlayerData = async () => {
    if (!user) return;

    // Fetch player profile
    const { data: playerData } = await supabase
      .from('players')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (playerData) {
      setPlayer(playerData);
      
      // Fetch player's videos
      const { data: videosData } = await supabase
        .from('videos')
        .select('*')
        .eq('player_id', playerData.id)
        .order('created_at', { ascending: false });
      
      if (videosData) {
        setVideos(videosData);
      }
    }
    
    setLoading(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        alert('El archivo es demasiado grande. Máximo 50MB.');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !player || !user) return;

    setUploading(true);

    try {
      // Upload video to storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('videos')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('videos')
        .getPublicUrl(fileName);

      // Save video metadata to database
      const { error: dbError } = await supabase
        .from('videos')
        .insert({
          player_id: player.id,
          user_id: user.id,
          title: videoTitle || 'Sin título',
          description: videoDescription,
          video_url: publicUrl,
        });

      if (dbError) throw dbError;

      // Reset form and refresh
      setVideoTitle('');
      setVideoDescription('');
      setSelectedFile(null);
      setUploadDialogOpen(false);
      fetchPlayerData();
      
    } catch (error) {
      console.error('Error uploading video:', error);
      alert('Error al subir el video. Inténtalo de nuevo.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteVideo = async (videoId: string, videoUrl: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este video?')) return;

    try {
      // Delete from database
      const { error: dbError } = await supabase
        .from('videos')
        .delete()
        .eq('id', videoId);

      if (dbError) throw dbError;

      // Delete from storage
      const filePath = videoUrl.split('/').pop();
      if (filePath) {
        await supabase.storage
          .from('videos')
          .remove([`${user?.id}/${filePath}`]);
      }

      fetchPlayerData();
    } catch (error) {
      console.error('Error deleting video:', error);
      alert('Error al eliminar el video.');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link to="/">
                <Button variant="ghost" className="text-white hover:bg-green-600">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Volver
                </Button>
              </Link>
              <span className="text-2xl">⚽</span>
              <h1 className="text-xl font-bold">Mi Perfil</h1>
            </div>
            <Button variant="ghost" className="text-white hover:bg-green-600" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Salir
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 rounded-lg" />
            <div className="h-64 bg-gray-200 rounded-lg" />
          </div>
        ) : !player ? (
          <Card className="text-center py-12">
            <CardContent>
              <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No se encontró tu perfil de jugador</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Player Info */}
            <Card className="shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                  <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-5xl font-bold">
                    {player.nickname.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-center md:text-left flex-1">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      {player.nickname}
                    </h2>
                    <p className="text-lg text-gray-600 mb-4">
                      {player.full_name}
                    </p>
                    <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-full">
                      <MapPin className="mr-2 h-4 w-4" />
                      {player.position}
                    </div>
                  </div>
                  <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-green-600 hover:bg-green-700">
                        <Upload className="mr-2 h-4 w-4" />
                        Subir Jugada
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Subir Nueva Jugada</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div className="space-y-2">
                          <Label htmlFor="title">Título de la jugada</Label>
                          <Input
                            id="title"
                            placeholder="Ej: Golazo de volea"
                            value={videoTitle}
                            onChange={(e) => setVideoTitle(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="description">Descripción (opcional)</Label>
                          <Textarea
                            id="description"
                            placeholder="Describe tu jugada..."
                            value={videoDescription}
                            onChange={(e) => setVideoDescription(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="video">Video (máx. 50MB)</Label>
                          <Input
                            id="video"
                            type="file"
                            accept="video/*"
                            onChange={handleFileSelect}
                            ref={fileInputRef}
                          />
                          {selectedFile && (
                            <p className="text-sm text-green-600">
                              Archivo seleccionado: {selectedFile.name}
                            </p>
                          )}
                        </div>
                        <Button
                          onClick={handleUpload}
                          disabled={!selectedFile || uploading}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          {uploading ? (
                            <>
                              <span className="animate-spin mr-2">⏳</span>
                              Subiendo...
                            </>
                          ) : (
                            <>
                              <Upload className="mr-2 h-4 w-4" />
                              Subir Video
                            </>
                          )}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            {/* Videos Section */}
            <div>
              <h3 className="text-2xl font-bold mb-6 flex items-center">
                <VideoIcon className="mr-2 h-6 w-6 text-green-600" />
                Mis Jugadas ({videos.length})
              </h3>

              {videos.length === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <VideoIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Aún no has subido ninguna jugada</p>
                    <Button 
                      onClick={() => setUploadDialogOpen(true)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Subir Mi Primera Jugada
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {videos.map((video) => (
                    <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <div 
                        className="aspect-video bg-gray-900 relative cursor-pointer group"
                        onClick={() => setSelectedVideo(video)}
                      >
                        <video
                          src={video.video_url}
                          className="w-full h-full object-cover"
                          preload="metadata"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Play className="h-12 w-12 text-white" />
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-gray-900 mb-1 truncate">
                          {video.title}
                        </h4>
                        {video.description && (
                          <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                            {video.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400">
                            {new Date(video.created_at).toLocaleDateString('es-ES')}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteVideo(video.id, video.video_url)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Video Player Modal */}
      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          {selectedVideo && (
            <div>
              <div className="aspect-video bg-black">
                <video
                  src={selectedVideo.video_url}
                  controls
                  autoPlay
                  className="w-full h-full"
                />
              </div>
              <div className="p-4">
                <h3 className="text-xl font-bold">{selectedVideo.title}</h3>
                {selectedVideo.description && (
                  <p className="text-gray-600 mt-2">{selectedVideo.description}</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
