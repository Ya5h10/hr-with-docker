import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Settings, HelpCircle, LogOut, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/authStore';
import { useCreditStore } from '@/stores/creditStore';
import { cn } from '@/lib/utils';

interface WorkspaceCardProps {
  className?: string;
  onNavigate?: () => void;
}

const formatInitials = (name: string) => {
  if (!name) return 'U';
  const [first, second] = name.split(' ');
  if (first && second) {
    return `${first[0]}${second[0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const formatRole = (role?: string) => {
  if (!role) return 'Workspace';
  return role
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

const formatCredits = (value: number) => value.toLocaleString();

export const WorkspaceCard: React.FC<WorkspaceCardProps> = ({ className, onNavigate }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { balance } = useCreditStore();

  const displayName = user?.name ?? 'Guest User';
  const workspaceLabel = formatRole(user?.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
    onNavigate?.();
  };

  const handleSupport = () => {
    window.open('https://support.scoutly.ai', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={cn('border-t border-border/60 pt-4', className)}>
      <Card className="border-border/80 bg-card/95 shadow-none">
        <div className="flex items-center gap-3 px-4 py-4 border-b border-border/50">
          <Avatar>
            {user?.avatar_url && <AvatarImage src={user.avatar_url} alt={displayName} />}
            <AvatarFallback>{formatInitials(displayName)}</AvatarFallback>
          </Avatar>

          <div className="space-y-0.5">
            <p className="text-sm font-semibold leading-tight">{displayName}</p>
            <p className="text-xs text-muted-foreground">{workspaceLabel}</p>
          </div>
        </div>

        <div className="px-2 py-2 space-y-1">
          <WorkspaceAction
            icon={CreditCard}
            label="Credits"
            description={`${formatCredits(balance)} Credits`}
            to="/credits"
            onClick={onNavigate}
          />
          <WorkspaceAction
            icon={Settings}
            label="Settings"
            description="Global preferences"
            to="/settings"
            onClick={onNavigate}
          />
          <WorkspaceAction
            icon={HelpCircle}
            label="Support"
            description="Get help"
            onClick={() => {
              handleSupport();
              onNavigate?.();
            }}
            asButton
          />
        </div>

        <div className="px-2 pb-3 pt-1">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </Card>
    </div>
  );
};

interface WorkspaceActionProps {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  description?: string;
  to?: string;
  onClick?: () => void;
  asButton?: boolean;
}

const WorkspaceAction: React.FC<WorkspaceActionProps> = ({
  icon: Icon,
  label,
  description,
  to,
  onClick,
  asButton,
}) => {
  const content = (
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <div className="text-left">
          <p className="text-sm font-medium">{label}</p>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground/70" />
    </div>
  );

  if (asButton || !to) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      className="block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent"
    >
      {content}
    </Link>
  );
};


