'use client';

import { useEffect, useState } from 'react';

interface WalletProviderWrapperProps {
  children: React.ReactNode;
}

let walletProviderInitialized = false;

export function WalletProviderWrapper({ children }: WalletProviderWrapperProps) {
  const [isClient, setIsClient] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (!walletProviderInitialized) {
      walletProviderInitialized = true;
      setIsClient(true);
      setShouldRender(true);
    } else {
      setIsClient(true);
      setShouldRender(true);
    }
  }, []);

  if (!isClient || !shouldRender) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}
