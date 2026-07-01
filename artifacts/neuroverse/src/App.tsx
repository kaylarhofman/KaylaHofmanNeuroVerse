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
import AssessmentTeacher from "./pages/assessment/teacher";
import AssessmentReport from "./pages/assessment/report";
import NotFound from "./pages/not-found";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { EditionProvider } from "@/contexts/edition";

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
    colorPrimary: "#4DB8AF",
    colorForeground: "hsl(200, 40%, 15%)",
    colorMutedForeground: "hsl(200, 15%, 45%)",
    colorDanger: "hsl(0, 70%, 50%)",
    colorBackground: "hsl(175, 35%, 95%)",
    colorInput: "hsl(175, 25%, 88%)",
    colorInputForeground: "hsl(200, 40%, 15%)",
    colorNeutral: "hsl(175, 25%, 80%)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl border border-[#b2dedd]",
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

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-[100dvh] overflow-hidden">
      {/* gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#e8f7f6] via-[#f5fffe] to-[#fce8f0]" />
      {/* decorative blobs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#4DB8AF]/20 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#E8A0B4]/20 blur-3xl" />
      <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full bg-[#4DB8AF]/10 blur-2xl" />

      {/* left branding panel — hidden on small screens */}
      <div className="relative hidden lg:flex lg:w-[45%] flex-col justify-center px-16 py-12">
        <h1 className="text-4xl font-bold leading-tight text-[hsl(200,40%,15%)] mb-4">
          Your brain health,<br />
          <span className="text-[#4DB8AF]">tracked with precision.</span>
        </h1>
        <p className="text-base text-[hsl(200,15%,45%)] leading-relaxed max-w-sm">
          Five science-backed assessments. AI-scored reports. Insights you can share with your physician.
        </p>
        <div className="mt-12 flex flex-col gap-3">
          {["Voice & Speech Analysis", "Mobility & Gait Assessment", "Reaction Time Test", "Memory Recall Challenge", "Genetic Risk Evaluation"].map(item => (
            <div key={item} className="flex items-center gap-3 text-sm text-[hsl(200,30%,35%)]">
              <div className="w-2 h-2 rounded-full bg-[#4DB8AF] flex-shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* right form panel */}
      <div className="relative flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </div>
    </div>
  );
}

function SignInPage() {
  return (
    <AuthShell>
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </AuthShell>
  );
}

function SignUpPage() {
  return (
    <AuthShell>
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </AuthShell>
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
        <EditionProvider>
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
            <Route path="/assessment/:id/teacher">
              <ProtectedRoute component={AssessmentTeacher} />
            </Route>
            <Route path="/assessment/:id/report">
              <ProtectedRoute component={AssessmentReport} />
            </Route>
            
            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
        </EditionProvider>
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
