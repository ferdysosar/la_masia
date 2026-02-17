import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Users, Video, LogOut, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const { user, signOut } = useAuth();
  const [playerCount, setPlayerCount] = useState(0);
  const [videoCount, setVideoCount] = useState(0);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const { count: players } = await supabase
      .from('players')
      .select('*', { count: 'exact', head: true });
    
    const { count: videos } = await supabase
      .from('videos')
      .select('*', { count: 'exact', head: true });

    setPlayerCount(players || 0);
    setVideoCount(videos || 0);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">⚽</span>
              <h1 className="text-2xl font-bold">Fútbol Team</h1>
            </div>
            <nav className="flex items-center space-x-4">
              <Link to="/players">
                <Button variant="ghost" className="text-white hover:bg-green-600">
                  <Users className="mr-2 h-4 w-4" />
                  Jugadores
                </Button>
              </Link>
              {user ? (
                <>
                  <Link to="/profile">
                    <Button variant="ghost" className="text-white hover:bg-green-600">
                      <User className="mr-2 h-4 w-4" />
                      Mi Perfil
                    </Button>
                  </Link>
                  <Button variant="ghost" className="text-white hover:bg-green-600" onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Salir
                  </Button>
                </>
              ) : (
                <Link to="/login">
                  <Button className="bg-white text-green-700 hover:bg-gray-100">
                    Iniciar Sesión
                  </Button>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-green-800 to-emerald-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Nuestro Grupo de Fútbol
            </h2>
            <p className="text-xl text-green-100 max-w-2xl mx-auto">
              El mejor fútbol de barrio. Conoce a nuestros jugadores, 
              comparte tus mejores jugadas y únete a la diversión.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 -mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-lg">
              <CardContent className="p-6 flex items-center space-x-4">
                <div className="bg-green-100 p-4 rounded-full">
                  <Users className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Jugadores</p>
                  <p className="text-3xl font-bold">{playerCount}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-lg">
              <CardContent className="p-6 flex items-center space-x-4">
                <div className="bg-blue-100 p-4 rounded-full">
                  <Video className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Jugadas Subidas</p>
                  <p className="text-3xl font-bold">{videoCount}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Location Map */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="shadow-lg overflow-hidden">
            <CardHeader className="bg-green-50">
              <CardTitle className="flex items-center text-2xl">
                <MapPin className="mr-2 h-6 w-6 text-green-600" />
                Dónde Jugamos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="aspect-video w-full bg-gray-200 relative">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1000!2d-3.7038!3d40.4168!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDCsDI1JzAwLjUiTiAzwrA0MicxMy43Ilc!5e0!3m2!1ses!2ses!4v1"
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '400px' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Ubicación del campo de fútbol"
                />
              </div>
              <div className="p-6">
                <p className="text-gray-600">
                  <strong>Campo Municipal de Fútbol</strong><br />
                  Nos reunimos todos los sábados a las 10:00 AM<br />
                  ¡Ven a jugar con nosotros!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="py-12 bg-green-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h3 className="text-2xl font-bold mb-4">¿Quieres unirte al equipo?</h3>
            <p className="text-gray-600 mb-6">
              Crea tu perfil, sube tus mejores jugadas y forma parte de nuestra comunidad.
            </p>
            <Link to="/register">
              <Button size="lg" className="bg-green-600 hover:bg-green-700">
                Crear Mi Perfil
              </Button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
