import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  Link,
  useNavigate,
} from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/login';
import RegisterPage from './pages/register';
import HomePage from './pages/home';
import FaqListPage from './pages/faq-list';
import AskFaqPage from './pages/ask-faq';
import FaqDetailPage from './pages/faq-detail';
import ProfilePage from './pages/profile';
import AdminAnalyticsPage from './pages/admin-analytics';

function RootLayout() {
  const { user, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const isHome = window.location.pathname === '/';

  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className={`sticky top-0 z-50 transition-all duration-200 ${
        isHome ? 'bg-transparent' : 'border-b border-gray-200/80 bg-white/95 backdrop-blur-md'
      }`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-10">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 text-xs font-bold text-white shadow-sm">
                CQ
              </div>
              <span className="text-lg font-extrabold tracking-tight text-gray-900">
                Campus<span className="text-indigo-600">Query</span>
              </span>
            </Link>
            <nav className="hidden items-center gap-1 sm:flex">
              <Link
                to="/faqs"
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 [&.active]:bg-indigo-50 [&.active]:text-indigo-700"
                activeOptions={{ exact: true }}
              >
                Browse FAQs
              </Link>
              <Link
                to="/faqs/ask"
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 [&.active]:bg-indigo-50 [&.active]:text-indigo-700"
              >
                Ask Question
              </Link>
              {(user?.role === 'admin' || user?.role === 'moderator') && (
                <Link
                  to="/admin/analytics"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 [&.active]:bg-indigo-50 [&.active]:text-indigo-700"
                >
                  Analytics
                </Link>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {isLoading ? (
              <div className="h-8 w-24 animate-pulse rounded-lg bg-gray-200" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 text-[10px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline">{user.name}</span>
                </Link>
                <button
                  onClick={() => { logout(); navigate({ to: '/' }); }}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-600 hover:to-indigo-700 hover:shadow-md"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} CampusQuery. Built for students, by students.</p>
        </div>
      </footer>
      <TanStackRouterDevtools />
    </div>
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
});

const faqListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/faqs',
  component: FaqListPage,
});

const askFaqRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/faqs/ask',
  component: AskFaqPage,
});

const faqDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/faqs/$id',
  component: FaqDetailPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: ProfilePage,
});

const adminAnalyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/analytics',
  component: AdminAnalyticsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  registerRoute,
  faqListRoute,
  askFaqRoute,
  faqDetailRoute,
  profileRoute,
  adminAnalyticsRoute,
]);

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default router;
