import React from 'react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';

const INTEGRATIONS = [
  { name: 'Google Calendar', description: 'Sync interviews with Google Calendar', connected: true },
  { name: 'Zoom', description: 'Auto-generate Zoom meeting links', connected: true },
  { name: 'Slack', description: 'Send notifications to Slack', connected: false },
  { name: 'LinkedIn', description: 'Import candidate profiles', connected: false },
];

const IntegrationsPage: React.FC = () => {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">Integrations</h1>
        <p className="text-sm text-muted-foreground">Connect Scoutly with your favorite tools</p>
      </div>

      <CanAccess
        permission={Permission.SETTINGS_INTEGRATIONS}
        fallback={
          <div className="text-center py-12 rounded-lg border">
            <p className="text-muted-foreground">You don't have permission to manage integrations.</p>
          </div>
        }
      >
        <div className="space-y-4">
          {INTEGRATIONS.map((integration) => (
            <div key={integration.name} className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="text-sm font-medium">{integration.name}</p>
                <p className="text-xs text-muted-foreground">{integration.description}</p>
              </div>
              <button
                className={`px-4 py-2 rounded-lg text-sm ${
                  integration.connected
                    ? 'border border-input hover:bg-accent'
                    : 'bg-primary-600 hover:bg-primary-700 text-white'
                }`}
              >
                {integration.connected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          ))}
        </div>
      </CanAccess>
    </div>
  );
};

export default IntegrationsPage;

