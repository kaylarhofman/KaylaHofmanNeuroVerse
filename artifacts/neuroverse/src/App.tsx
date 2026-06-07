import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useAuth } from '@clerk/react';
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";

import LandingPage from "./pages/landing";
import DashboardPage from "./pages/dashboard";
import ProfilePage from "./pages/profile";
import AssessmentOverview from "./pages/assessment/overview";
import AssessmentVoice from "./pages/assessment/voice";
import AssessmentMobility from "./pages/assessment/mobility";
import AssessmentReaction from "./pages/assessment/reaction";
import AssessmentMemory from "./pages/assessment/memory";
import AssessmentGenetic from "./pages/assessment/genetic";
import AssessmentReport from "./pages/assessment/report";
import NotFound from "./pages/not-found";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = (error as { status?: number })?.status;
        if (status === 401) return failureCount < 3;
        return failureCount < 1;
      },
      retryDelay: (attempt) => Math.min(600 * 2 ** attempt, 8000),
    },
  },
});

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo-main.png`,
  },
  variables: {
    colorPrimary: "hsl(173, 80%, 25%)",
    colorForeground: "hsl(200, 40%, 15%)",
    colorMutedForeground: "hsl(200, 15%, 45%)",
    colorDanger: "hsl(0, 70%, 50%)",
    colorBackground: "hsl(0, 0%, 100%)",
    colorInput: "hsl(195, 20%, 88%)",
    colorInputForeground: "hsl(200, 40%, 15%)",
    colorNeutral: "hsl(195, 20%, 88%)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl border border-border",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-2xl font-bold text-foreground",
    headerSubtitle: "text-muted-foreground",
    logoBox: "!w-40 !h-auto mx-auto mb-1",
    logoImage: "!w-40 !h-auto object-contain",
    socialButtonsRoot: "hidden",
    socialButtonsOauthButtonsBlock: "hidden",
    dividerRow: "hidden",
    formFieldLabel: "text-foreground font-medium",
    footerActionLink: "text-primary hover:text-primary/90 font-medium",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground",
    identityPreviewEditButton: "text-primary hover:text-primary/90",
    formFieldSuccessText: "text-primary",
    alertText: "text-destructive",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 py-12">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 py-12">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkAuthTokenSyncer() {
  const { getToken } = useAuth();
  useEffect(() => {
    setAuthTokenGetter(() => getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);
  return null;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        if (userId === null) {
          // Signed out — wipe everything so no data leaks to next user
          queryClient.clear();
        } else {
          // Signed in — invalidate so queries refetch with the new token,
          // but keep stale data visible while loading
          queryClient.invalidateQueries();
        }
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function HomeRedirect() {
  return <LandingPage />;
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <>
      <Show when="signed-in">
        <Component />
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome to NeuroVerse",
            subtitle: "Sign in to access your assessment dashboard",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Begin tracking your brain health today",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkAuthTokenSyncer />
          <ClerkQueryClientCacheInvalidator />
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            
            <Route path="/dashboard">
              <ProtectedRoute component={DashboardPage} />
            </Route>
            <Route path="/profile">
              <ProtectedRoute component={ProfilePage} />
            </Route>
            <Route path="/assessment">
              <Show when="signed-in"><Redirect to="/dashboard" /></Show>
              <Show when="signed-out"><Redirect to="/sign-up" /></Show>
            </Route>
            <Route path="/assessment/:id">
              <ProtectedRoute component={AssessmentOverview} />
            </Route>
            <Route path="/assessment/:id/voice">
              <ProtectedRoute component={AssessmentVoice} />
            </Route>
            <Route path="/assessment/:id/mobility">
              <ProtectedRoute component={AssessmentMobility} />
            </Route>
            <Route path="/assessment/:id/reaction">
              <ProtectedRoute component={AssessmentReaction} />
            </Route>
            <Route path="/assessment/:id/memory">
              <ProtectedRoute component={AssessmentMemory} />
            </Route>
            <Route path="/assessment/:id/genetic">
              <ProtectedRoute component={AssessmentGenetic} />
            </Route>
            <Route path="/assessment/:id/report">
              <ProtectedRoute component={AssessmentReport} />
            </Route>
            
            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
