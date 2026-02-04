import { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { ChatBot } from '@/components/shared/ChatBot';
import { SectionExplainerGate } from '@/components/shared/SectionExplainer';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { cn } from '@/lib/utils';

export function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  const isAnalystPage = location.pathname === '/analyst';

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="h-screen min-h-screen flex overflow-hidden bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((c) => !c)} />
      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 min-h-0 bg-background transition-[padding] duration-300 ease-in-out',
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        )}
      >
        <Header onMenuClick={() => setMobileNavOpen(true)} />
        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-6 lg:p-8 bg-background">
          <Outlet />
        </main>
      </div>
      {!isAnalystPage && <ChatBot />}
      <ErrorBoundary>
        <SectionExplainerGate />
      </ErrorBoundary>
    </div>
  );
}
