import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  Users,
  Plug,
  IdCard,
  Building2,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();

  const menuItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/',
      roles: ['SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'TEAM_MEMBER', 'VIEWER'],
    },
    {
      label: 'Jobs',
      icon: Briefcase,
      path: '/jobs',
      roles: ['SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'TEAM_MEMBER'],
    },
    {
      label: 'Calendar',
      icon: Calendar,
      path: '/calendar',
      roles: ['SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'TEAM_MEMBER'],
    },
    {
      label: 'Team',
      icon: Users,
      path: '/team',
      roles: ['SUPER_ADMIN', 'ADMIN', 'RECRUITER'],
    },
    {
      label: 'Integrations',
      icon: Plug,
      path: '/integrations',
      roles: ['SUPER_ADMIN', 'ADMIN'],
    },
    {
      label: 'Clients',
      icon: IdCard,
      path: '/client-portal',
      roles: ['SUPER_ADMIN', 'ADMIN', 'RECRUITER', 'TEAM_MEMBER'],
    },
    {
      label: 'Client Portal',
      icon: Building2,
      path: '/client-portal',
      roles: ['CLIENT'],
    },
  ];

  const filteredMenuItems = menuItems.filter((item) =>
    user?.role ? item.roles.includes(user.role) : false
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen w-64 bg-card border-r transition-transform lg:translate-x-0 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          <nav className="flex flex-1 flex-col gap-2 p-4 overflow-y-auto">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    )
                  }
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto px-4 pb-6">
            <div className="rounded-xl border bg-muted/40 p-4 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Need help?
                </p>
                <p className="text-sm text-muted-foreground">
                  Our team can help you get the most out of Scoutly.
                </p>
              </div>
              <Button className="w-full" onClick={onClose} asChild>
                <a href="mailto:support@scoutly.com">Contact us</a>
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

