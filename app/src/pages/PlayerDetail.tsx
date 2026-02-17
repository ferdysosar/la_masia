import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase, type Player, type Video } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ArrowLeft, Video as VideoIcon, Play, User, MapPin, Calendar } from 'lucide-react';

export default function PlayerDetail() {
  const { id } = useParams<{ id: string }>();
  const [player, setPlayer] = useState<Player | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  useEffect(() => {
    if (id) {
      fetchPlayerData();
    }
  }, [id]);

  const fetchPlayerData = async () => {
    // Fetch player
    const { data: playerData } = await supabase
      .from('players')
      .select('*')
      .eq('id', id)
      .single();

    if (playerData) {
      setPlayer(playerData);

      // Fetch player's videos
      const { data: videosData } = await supabase
        .from('videos')
        .select('*')
        .eq('player_id', id)
        .order('created_at', { ascending: false });

      if (videosData) {
        setVideos(videosData);
      }
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-green-700 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="animate-pulse h-8 w-32 bg-green-600 rounded" />
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 rounded-lg" />
            <div className="h-64 bg-gray-200 rounded-lg" />
          </div>
        </main>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-green-700 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link to="/players">
              <Button variant="ghost" className="text-white hover:bg-green-600">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver a Jugadores
              </Button>
            </Link>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Jugador no encontrado</p>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link to="/players">
                <Button variant="ghost" className="text-white hover:bg-green-600">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Volver
                </Button>
              </Link>
              <span className="text-2xl">⚽</span>
              <h1 className="text-xl font-bold">Perfil de Jugador</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Player Info */}
          <Card className="shadow-lg">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-5xl font-bold">
                  {player.nickname.charAt(0).toUpperCase()}
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    {player.nickname}
                  </h2>
                  <p className="text-lg text-gray-600 mb-4">
                    {player.full_name}
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                    <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-full">
                      <MapPin className="mr-2 h-4 w-4" />
                      {player.position}
                    </div>
                    <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full">
                      <Calendar className="mr-2 h-4 w-4" />
                      Miembro desde {new Date(player.created_at).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Videos Section */}
          <div>
            <h3 className="text-2xl font-bold mb-6 flex items-center">
              <VideoIcon className="mr-2 h-6 w-6 text-green-600" />
              Jugadas de {player.nickname} ({videos.length})
            </h3>

            {videos.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <VideoIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {player.nickname} aún no ha subido ninguna jugada
                  </p>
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
                      <span className="text-xs text-gray-400">
                        {new Date(video.created_at).toLocaleDateString('es-ES')}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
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
