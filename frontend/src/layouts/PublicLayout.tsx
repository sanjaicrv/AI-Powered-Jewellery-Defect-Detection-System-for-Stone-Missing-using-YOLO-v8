import React from 'react';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-[#FAFBFC] text-[#111827] font-sans antialiased">
      {children}
    </div>
  );
};

export default PublicLayout;
