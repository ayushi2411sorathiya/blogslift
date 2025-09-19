
import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FestivalBackground from './FestivalBackground.tsx';

const Layout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen relative">
      <FestivalBackground />
      <Navbar />
      <main className="flex-grow pt-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
