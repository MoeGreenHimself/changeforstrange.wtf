import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import { Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { RuntimeProvider } from "./contexts/RuntimeContext";
import { PersonaProvider } from "./contexts/PersonaContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { RealtimeNotificationProvider } from "./contexts/RealtimeNotificationContext";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Upload from "./pages/Upload";
import Watch from "./pages/Watch";
import { AdminModerationDashboard } from "./modules/AdminModerationDashboard";
import { CreatorAnalyticsDashboard } from "./modules/CreatorAnalyticsDashboard";
import { NotificationsPanel } from "./components/NotificationsPanel";
import { UserProfile } from "./modules/UserProfile";
import { CreatorOnboarding } from "./modules/CreatorOnboarding";
import { SearchPage } from "./modules/SearchPage";
import { FollowingFeed } from "./modules/FollowingFeed";
import { ShortsFeed } from "./modules/ShortsFeed";
import { ShortsUpload } from "./modules/ShortsUpload";
import { SearchAnalyticsCharts } from "./components/SearchAnalyticsCharts";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Careers from "./pages/Careers";
import Affiliates from "./pages/Affiliates";
import Videos from "./pages/Videos";
import Categories from "./pages/Categories";
import LiveStreams from "./pages/LiveStreams";
import Creators from "./pages/Creators";
import Contests from "./pages/Contests";
import Merchandise from "./pages/Merchandise";
import BuyCockCoin from "./pages/BuyCockCoin";
import Sitemap from "./pages/Sitemap";
import AdminEntry from "./pages/AdminEntry";
import { SignUp } from "./modules/SignUp";
import { Login } from "./modules/Login";
import UserWallet from "./pages/UserWallet";
import CreatorWallet from "./pages/CreatorWallet";
import ChatCustomizer from "./pages/ChatCustomizer";
import { ProfileCreationGateway } from "@/components/ProfileCreationGateway";
import PublicProfile from "@/pages/PublicProfile";
import CreatorProfilePage from "@/pages/CreatorProfile";
import ProfileCreationPage from "@/pages/ProfileCreationGateway";
import AdminModeration from "@/pages/AdminModeration";
import CreatorSearchAnalytics from "@/pages/CreatorSearchAnalytics";
import CreatorSettings from "@/pages/CreatorSettings";
import SimpleProfileCreation from "./pages/SimpleProfileCreation";
import GoLive from "./pages/GoLive";
import CreatorDashboard from "./pages/CreatorDashboard";

function Router() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <Switch>
      <Route path={"/"} component={Landing} />
      <Route path={"/home"} component={Home} />
          <Route path={"/upload"} component={Upload} />
      <Route path={"/settings"} component={Settings} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/watch/:id"} component={Watch} />
      <Route path={"/admin"} component={AdminEntry} />
      <Route path={"admin/moderation"} component={AdminModeration} />
      <Route path={"/creator/analytics"} component={CreatorAnalyticsDashboard} />
      <Route path={"/search"} component={SearchPage} />
      <Route path={"/feed/following"} component={FollowingFeed} />
      <Route path={"/shorts"} component={ShortsFeed} />
      <Route path={"/shorts/upload"} component={ShortsUpload} />
        <Route path="/creator/analytics/search" component={CreatorSearchAnalytics} />
        <Route path="/creator/settings" component={CreatorSettings} />
      <Route path={"/about"} component={About} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/careers"} component={Careers} />
      <Route path={"/affiliates"} component={Affiliates} />
      <Route path={"/videos"} component={Videos} />
      <Route path={"/categories"} component={Categories} />
      <Route path={"/live"} component={LiveStreams} />
      <Route path={"/creators"} component={Creators} />
      <Route path={"/contests"} component={Contests} />
      <Route path={"/merchandise"} component={Merchandise} />
      <Route path={"/buy-cockcoin"} component={BuyCockCoin} />
      <Route path={"/sitemap"} component={Sitemap} />
      <Route path={"/auth/signup"} component={SignUp} />
      <Route path={"/auth/login"} component={Login} />
      <Route path={"/creator/onboarding"} component={CreatorOnboarding} />
      <Route path={"/user/:userId"} component={UserProfile} />
      <Route path={"/wallet"} component={UserWallet} />
      <Route path={"/creator/wallet"} component={CreatorWallet} />
      <Route path={"/creator/chat-customizer"} component={ChatCustomizer} />
        <Route path="/profile/create" component={SimpleProfileCreation} />
      <Route path="/go-live" component={GoLive} />
      <Route path="/creator/dashboard" component={CreatorDashboard} />        <Route path="/user/:userId" component={PublicProfile} />
      <Route path="/creator/:creatorId" component={CreatorProfilePage} />
      <Route path={"/404"} component={NotFound} />
      <Route path={"/:id"} component={NotFound} />
      </Switch>
    </Suspense>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <RuntimeProvider>
        <PersonaProvider>
          <NotificationProvider>
            <RealtimeNotificationProvider>
              <ThemeProvider
              defaultTheme="dark"
              // switchable
            >
              <TooltipProvider>
                <Toaster />
                <div className="flex flex-col min-h-screen">
                  <Header />
                  <div className="flex justify-end p-4 border-b border-gray-700">
                    <NotificationsPanel />
                  </div>
                  <div className="flex-1">
                    <Router />
                  </div>
                  <Footer />
                </div>
              </TooltipProvider>
              </ThemeProvider>
            </RealtimeNotificationProvider>
          </NotificationProvider>
        </PersonaProvider>
      </RuntimeProvider>
    </ErrorBoundary>
  );
}

export default App;
