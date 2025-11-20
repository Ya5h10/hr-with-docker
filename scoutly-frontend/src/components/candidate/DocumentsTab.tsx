import React, { useRef } from 'react';
import { FileText, Download, Eye, Upload, Trash2 } from 'lucide-react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';

interface DocumentsTabProps {
  candidateId: string;
}

export const DocumentsTab: React.FC<DocumentsTabProps> = ({ candidateId: _candidateId }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock documents
  const documents = [
    {
      id: '1',
      name: 'Resume_Sarah_Johnson.pdf',
      type: 'resume',
      size: '2.4 MB',
      uploaded_at: '2024-11-01',
      url: 'https://example.com/resume.pdf',
    },
    {
      id: '2',
      name: 'Cover_Letter.pdf',
      type: 'cover_letter',
      size: '145 KB',
      uploaded_at: '2024-11-01',
      url: 'https://example.com/cover.pdf',
    },
    {
      id: '3',
      name: 'AWS_Certificate.pdf',
      type: 'certificate',
      size: '890 KB',
      uploaded_at: '2024-10-15',
      url: 'https://example.com/cert.pdf',
    },
  ];

  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const getDocumentIcon = () => {
    return <FileText className="h-6 w-6 text-primary-600" />;
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Upload Section */}
      <CanAccess permission={Permission.CANDIDATE_EDIT}>
        <div className="bg-card border-2 border-dashed rounded-lg p-8 text-center">
          <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">Upload Documents</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Upload resume, certificates, or other relevant documents
          </p>
          <button
            onClick={handleUpload}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm"
          >
            Select Files
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx"
            className="hidden"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Supported formats: PDF, DOC, DOCX (Max 10MB)
          </p>
        </div>
      </CanAccess>

      {/* Documents List */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Documents ({documents.length})</h3>
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="bg-card border rounded-lg p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            {/* Icon */}
            <div className="h-12 w-12 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
              {getDocumentIcon()}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h4 className="font-medium truncate">{doc.name}</h4>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span className="capitalize">{doc.type.replace('_', ' ')}</span>
                <span>•</span>
                <span>{doc.size}</span>
                <span>•</span>
                <span>Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                className="p-2 hover:bg-accent rounded-lg"
                title="View"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                className="p-2 hover:bg-accent rounded-lg"
                title="Download"
              >
                <Download className="h-4 w-4" />
              </button>
              <CanAccess permission={Permission.CANDIDATE_DELETE}>
                <button
                  className="p-2 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-lg text-danger-600"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </CanAccess>
            </div>
          </div>
        ))}
      </div>

      {documents.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p>No documents uploaded yet</p>
        </div>
      )}
    </div>
  );
};

