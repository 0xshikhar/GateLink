'use client';

import * as React from 'react';
import '@rainbow-me/rainbowkit/styles.css';

import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import {
    QueryClientProvider,
    QueryClient,
} from "@tanstack/react-query";

import { xLayer, xLayerTestnet } from '@/lib/customChain';
import { env } from '@/env.mjs';
import { WalletProviderWrapper } from '@/components/WalletProviderWrapper';

const projectId = env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '9811958bd307518b364ff7178034c435';


const config = getDefaultConfig({
    appName: 'Policy Gate',
    projectId: projectId,
    chains: [xLayer, xLayerTestnet],
    ssr: false, // Disable SSR to prevent IndexedDB issues
});

const demoAppInfo = {
    appName: 'GateLink',
};

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <WalletProviderWrapper>
            <WagmiProvider config={config}>
                <QueryClientProvider client={queryClient}>
                    <RainbowKitProvider appInfo={demoAppInfo}>
                        {children}
                    </RainbowKitProvider>
                </QueryClientProvider>
            </WagmiProvider>
        </WalletProviderWrapper>
    );
}
