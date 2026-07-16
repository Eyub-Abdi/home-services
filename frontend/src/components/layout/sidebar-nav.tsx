import { NavLink } from 'react-router-dom';
import {
  CalendarClock,
  ClipboardList,
  HardHat,
  LayoutDashboard,
  Map,
  Target,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import logoUrl from '@/assets/logo.png';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/listings', label: 'Listings', icon: Map, end: false },
  { to: '/fundis', label: 'Fundis', icon: HardHat, end: false },
  { to: '/requests', label: 'Requests', icon: ClipboardList, end: false },
  { to: '/viewings', label: 'Viewings', icon: CalendarClock, end: false },
  { to: '/leads', label: 'Buyer leads', icon: Target, end: false },
] as const;

/** The Zanzibar Admin wordmark used in the sidebar header. */
export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={logoUrl}
        alt="Zanzibar Property &amp; Construction Platform"
        className="size-9 shrink-0 rounded-lg object-cover ring-1 ring-sidebar-border"
      />
      <div className="leading-tight">
        <div className="text-sm font-semibold text-sidebar-foreground">
          Zanzibar
        </div>
        <div className="text-[0.6875rem] font-medium uppercase tracking-wider text-sidebar-muted">
          Property &amp; Build
        </div>
      </div>
    </div>
  );
}

/** Navigation links, shared by the desktop sidebar and the mobile drawer. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Main navigation">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar',
              isActive
                ? 'bg-sidebar-accent text-sidebar-foreground'
                : 'text-sidebar-muted hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
            )
          }
        >
          {({ isActive }) => (
            <>
              {/* Active indicator — ochre rail */}
              <span
                className={cn(
                  'absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary transition-opacity',
                  isActive ? 'opacity-100' : 'opacity-0',
                )}
              />
              <Icon
                className={cn(
                  'size-[1.15rem] shrink-0 transition-colors',
                  isActive ? 'text-primary' : 'text-sidebar-muted group-hover:text-sidebar-foreground',
                )}
              />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
