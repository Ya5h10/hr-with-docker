import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, FileText, X, Loader2, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import onboardingService, { type OnboardingDocument } from '@/services/onboardingService';
import { cn } from '@/lib/utils';

interface DocumentUploadPanelProps {
  jobId: string;
  onDocumentsChange?: (documents: OnboardingDocument[]) => void;
}

const DOCUMENT_TYPES = [
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'OFFER_LETTER', label: 'Offer Letter' },
  { value: 'POLICY', label: 'Policy Document' },
  { value: 'OTHER', label: 'Other' },
] as const;

export const DocumentUploadPanel: React.FC<DocumentUploadPanelProps> = ({
  jobId,
  onDocumentsChange,
}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedType, setSelectedType] = useState<string>('CONTRACT');
  const [uploading, setUploading] = useState(false);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['onboarding-documents', jobId],
    queryFn: () => onboardingService.getDocuments(jobId),
  });

  useEffect(() => {
    if (onDocumentsChange) {
      onDocumentsChange(documents);
    }
  }, [documents, onDocumentsChange]);

  const deleteMutation = useMutation({
    mutationFn: (documentId: string) => onboardingService.deleteDocument(jobId, documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboarding-documents', jobId] });
      toast({ title: 'Document deleted successfully' });
    },
    onError: () => {
      toast({ title: 'Failed to delete document', variant: 'destructive' });
    },
  });

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      setUploading(true);

      try {
        await onboardingService.uploadDocument(jobId, file, selectedType);
        queryClient.invalidateQueries({ queryKey: ['onboarding-documents', jobId] });
        toast({
          title: 'Document uploaded successfully',
          description: `${file.name} has been uploaded.`,
        });
      } catch (error: any) {
        toast({
          title: 'Upload failed',
          description: error?.response?.data?.error || 'Failed to upload document',
          variant: 'destructive',
        });
      } finally {
        setUploading(false);
      }
    },
    [jobId, selectedType, queryClient, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    multiple: false,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getTypeLabel = (type: string) => {
    return DOCUMENT_TYPES.find((t) => t.value === type)?.label || type;
  };

  return (
    <Card className="p-4 space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-1">Onboarding Documents</h3>
        <p className="text-sm text-muted-foreground">
          Upload contracts, offer letters, and policy documents for candidates to review
        </p>
      </div>

      {/* Document Type Selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Document Type</label>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DOCUMENT_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50',
          uploading && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} disabled={uploading} />
        {uploading ? (
          <div className="space-y-2">
            <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Uploading...</p>
          </div>
        ) : (
          <>
            <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            {isDragActive ? (
              <p className="text-sm font-medium">Drop the file here...</p>
            ) : (
              <>
                <p className="text-sm font-medium mb-1">Drag & drop a document here</p>
                <p className="text-xs text-muted-foreground mb-2">or click to browse</p>
                <Badge variant="outline" className="text-xs">
                  PDF, DOC, DOCX (max 10MB)
                </Badge>
              </>
            )}
          </>
        )}
      </div>

      {/* Documents List */}
      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading documents...</div>
      ) : documents.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Uploaded Documents ({documents.length})</p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {getTypeLabel(doc.type)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatFileSize(doc.size)}
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('Are you sure you want to delete this document?')) {
                      deleteMutation.mutate(doc.id);
                    }
                  }}
                  disabled={deleteMutation.isPending}
                  className="ml-2 flex-shrink-0"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 text-destructive" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground text-center py-4">
          No documents uploaded yet
        </div>
      )}
    </Card>
  );
};

