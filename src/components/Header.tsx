
import React from 'react';

const Header = () => {
  return (
    <header className="bg-primary text-primary-foreground py-4 px-6 shadow-md">
      <div className="container flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="Logo" className="h-8 w-8" />
          <h1 className="text-xl font-bold">Cha-ching! Changer</h1>
        </div>
        
        <div className="flex items-center space-x-4">
        </div>
      </div>
    </header>
  );
};

export default Header;
