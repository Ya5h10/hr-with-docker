import React from 'react';
import { X, Download, Filter } from 'lucide-react';

interface DrillDownModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  metric: string;
  data: any[];
}

export const DrillDownModal: React.FC<DrillDownModalProps> = ({
  isOpen,
  onClose,
  title,
  metric,
  data,
}) => {
  if (!isOpen) return null;

  const handleExport = () => {
    console.log('Exporting drill-down data for:', metric);
    // TODO: Implement export
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-card border rounded-lg shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Detailed breakdown for {metric}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-2 text-sm border rounded-lg hover:bg-accent"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-accent rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(80vh-80px)]">
          {/* Filters */}
          <div className="px-6 py-4 bg-accent/50 border-b">
            <div className="flex items-center gap-3">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select className="px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500">
                <option>All Stages</option>
                <option>Applied</option>
                <option>Screening</option>
                <option>Interview</option>
                <option>Offer</option>
              </select>
              <select className="px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500">
                <option>All Sources</option>
                <option>LinkedIn</option>
                <option>Indeed</option>
                <option>Referrals</option>
              </select>
              <input
                type="text"
                placeholder="Search..."
                className="px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Data Table */}
          <div className="px-6 py-4">
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold">Stage</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold">Source</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold">Score</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => (
                  <tr key={index} className="border-b hover:bg-accent">
                    <td className="py-3 px-4 text-sm font-medium">{item.name}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className="px-2 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 text-xs">
                        {item.stage}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{item.source}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className="font-medium text-success-600">{item.score}%</span>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{item.date}</td>
                    <td className="py-3 px-4 text-sm">
                      <button className="text-primary-600 hover:underline">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Empty State */}
            {data.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No data available</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {data.length > 0 && (
            <div className="px-6 py-4 border-t flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing 1-{Math.min(10, data.length)} of {data.length} results
              </p>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 text-sm border rounded-lg hover:bg-accent disabled:opacity-50">
                  Previous
                </button>
                <button className="px-3 py-1.5 text-sm border rounded-lg hover:bg-accent">
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

