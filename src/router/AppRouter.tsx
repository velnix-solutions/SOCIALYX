import { RouteGuard } from '../components/auth/RouteGuard';
import { useAppState } from '../context/AppStateContext';
import {
  AnalyticsPage,
  BrandHubPage,
  ContentCalendarPage,
  ContentEditorPage,
  ContentIdeasPage,
  ContentStudioPage,
  DashboardPage,
  DocsPage,
  ForgotPasswordPage,
  HelpPage,
  InvitationsPage,
  LandingPage,
  LegalPage,
  MediaLibraryPage,
  NotificationsPage,
  OnboardingPage,
  PricingPage,
  ProfileSettingsPage,
  PublishingCenterPage,
  SignInPage,
  SignUpPage,
  SocialAccountsPage,
  TeamManagementPage,
  TrendDiscoveryPage,
  UnauthorizedPage,
  WorkspaceSettingsPage,
  WorkspaceSetupPage,
} from '../pages';

function renderRouteContent(route: string) {
  switch (route) {
    case '/':
      return <LandingPage />;
    case '/login':
      return <SignInPage />;
    case '/signup':
      return <SignUpPage />;
    case '/forgot-password':
      return <ForgotPasswordPage />;
    case '/pricing':
      return <PricingPage />;
    case '/docs':
      return <DocsPage />;
    case '/unauthorized':
      return <UnauthorizedPage />;
    case '/invitations':
      return <InvitationsPage />;
    case '/onboarding':
      return <OnboardingPage />;
    case '/workspace-setup':
      return <WorkspaceSetupPage />;
    case '/dashboard':
      return <DashboardPage />;
    case '/workspace':
    case '/brands':
      return <BrandHubPage />;
    case '/trends':
      return <TrendDiscoveryPage />;
    case '/projects':
    case '/content-ideas':
      return <ContentIdeasPage />;
    case '/content-studio':
      return <ContentStudioPage />;
    case '/content-editor':
      return <ContentEditorPage />;
    case '/media':
      return <MediaLibraryPage />;
    case '/calendar':
      return <ContentCalendarPage />;
    case '/social-accounts':
      return <SocialAccountsPage />;
    case '/publishing':
      return <PublishingCenterPage />;
    case '/analytics':
      return <AnalyticsPage />;
    case '/notifications':
      return <NotificationsPage />;
    case '/team':
      return <TeamManagementPage />;
    case '/settings':
    case '/settings/workspace':
      return <WorkspaceSettingsPage />;
    case '/profile':
      return <ProfileSettingsPage />;
    case '/help':
      return <HelpPage />;
    case '/terms':
      return (
        <LegalPage
          title="Terms of Service"
          summary="These terms govern workspace access, publishing integrations, and editorial content creation on SOCIALYX by Velnix Solutions."
        />
      );
    case '/privacy':
      return (
        <LegalPage
          title="Privacy Policy"
          summary="SOCIALYX stores workspace brands, content drafts, and OAuth connection metadata scoped strictly to your authorized workspace."
        />
      );
    case '/cookies':
      return (
        <LegalPage
          title="Cookie Policy"
          summary="Essential browser session storage and authentication tokens keep your workspace preferences synced securely."
        />
      );
    default:
      return <UnauthorizedPage reason="not_found" />;
  }
}

export function AppRouter() {
  const { route } = useAppState();
  return <RouteGuard>{renderRouteContent(route)}</RouteGuard>;
}
