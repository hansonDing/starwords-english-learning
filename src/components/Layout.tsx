import { Outlet } from 'react-router';
import Navbar from './Navbar';
import Footer from './Footer';
import ParticleBackground from './ParticleBackground';

export default function Layout() {
  return (
    <div className="relative min-h-[100dvh] flex flex-col overflow-hidden">
      {/* Particle Background */}
      <ParticleBackground />

      {/* Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 relative z-10 pt-14">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
