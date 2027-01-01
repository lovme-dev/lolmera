import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { I18nextProvider } from 'react-i18next';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AuthModalProvider } from './contexts/AuthModalContext';
import { NotificationProvider } from './hooks/useNotifications';
import { LocalizationProvider } from './contexts/LocalizationContext';
import { AuthModal } from './components/auth/AuthModal';
import { CookieConsent } from './components/CookieConsent';
import InternetConnectionChecker from './components/InternetConnectionChecker';
import InternationalRedirect from './components/InternationalRedirect';
import { GlobalPushPrompt } from './components/push/GlobalPushPrompt';
import { Toaster } from '@/components/ui/sonner';
import { useLocation } from '@/lib/source-navigation';
import { usePageTracking } from './hooks/usePageTracking';
import { useAnalyticsTracking } from './hooks/useAnalyticsTracking';
import { supabase } from '@/lib/source-cloud';
import i18n from './i18n/config';

const Chatbot = lazy(() => import('./components/AIChatbotWidget').then(m => ({ default: m.AIChatbotWidget })));
function StorefrontEffects() {
  usePageTracking();
  useAnalyticsTracking();
  const { pathname } = useLocation();
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (!['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) return;
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);
  const showChatbot = !['/auth', '/admin', '/api/auth', '/pay/card', '/payment/success'].some(prefix => pathname.startsWith(prefix));
  return <><InternationalRedirect />{showChatbot && <Suspense fallback={null}><Chatbot /></Suspense>}</>;
}
export default function StorefrontShell({ children }: { children: ReactNode }) {
  return <I18nextProvider i18n={i18n}><AuthProvider><AuthModalProvider><NotificationProvider><LocalizationProvider>
    <InternetConnectionChecker /><GlobalPushPrompt /><StorefrontEffects />
    {children}<AuthModal /><CookieConsent /><Toaster />
  </LocalizationProvider></NotificationProvider></AuthModalProvider></AuthProvider></I18nextProvider>;
}