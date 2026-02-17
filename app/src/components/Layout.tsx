import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Users, MapPin, User, LogOut, Settings } from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white relative">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0D0D0D]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">⚽</span>
              <span className="text-xl font-bold tracking-wider" style={{ fontFamily: 'Bebas Neue' }}>
                LA MASÍA
              </span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              <Link to="/">
                <Button 
                  variant="ghost" 
                  className={`${isActive('/') ? 'text-[#00FF88]' : 'text-white/70'} hover:text-[#00FF88] hover:bg-white/5`}
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  Inicio
                </Button>
              </Link>
              <Link to="/jugadores">
                <Button 
                  variant="ghost" 
                  className={`${isActive('/jugadores') ? 'text-[#00FF88]' : 'text-white/70'} hover:text-[#00FF88] hover:bg-white/5`}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Jugadores
                </Button>
              </Link>
            </nav>

            {/* User actions */}
            <div className="flex items-center space-x-2">
              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <Link to="/admin">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-[#FFD700] hover:text-[#FFD700] hover:bg-[#FFD700]/10"
                      >
                        <Settings className="h-5 w-5" />
                      </Button>
                    </Link>
                  )}
                  <Link to="/perfil">
                    <Button 
                      variant="ghost" 
                      className="text-white/70 hover:text-[#00FF88] hover:bg-white/5"
                    >
                      <User className="mr-2 h-4 w-4" />
                      Mi Perfil
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    onClick={logout}
                    className="text-white/70 hover:text-red-400 hover:bg-red-400/10"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Salir
                  </Button>
                </>
              ) : (
                <Link to="/login">
                  <Button className="bg-[#00FF88] text-black hover:bg-[#00FF88]/90 font-semibold">
                    <User className="mr-2 h-4 w-4" />
                    Entrar
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="pt-16">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <span className="text-xl">⚽</span>
              <span className="text-lg font-bold tracking-wider" style={{ fontFamily: 'Bebas Neue' }}>
                LA MASÍA
              </span>
            </div>
            <p className="text-white/40 text-sm">
              El fútbol del barrio. Desde 2024.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
