import { createRootRoute, Outlet, useLocation } from '@tanstack/react-router';
import { NavbarHeader } from '../../components/Navbar/NavbarHeader';

export const Route = createRootRoute({
  component: () => {
    const location = useLocation();
    const isAuthRoute =
      location.pathname.includes('/user/login') ||
      location.pathname.includes('/user/register') ||
      location.pathname.includes('/user/verify') ||
      location.pathname.includes('/user/reset');

    // Judging is screen shared on a laptop: every row of height goes to the
    // photos, so no navbar and no footer (see Footer.astro); the admin tabs
    // still lead back to the rest of the admin
    const isJudgingRoute = location.pathname.includes('/admin/judging');

    if (isAuthRoute) {
      return <Outlet />;
    }

    return (
      <div
        className="flex flex-col flex-1"
        data-hide-footer={isJudgingRoute || undefined}
      >
        {!isJudgingRoute && <NavbarHeader />}
        <div className="flex-1 w-full bg-background relative">
          <main className="max-w-7xl mx-auto px-6 min-h-[80dvh]">
            <Outlet />
          </main>
        </div>
      </div>
    );
  },
});
