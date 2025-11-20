import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useDropzone } from 'react-dropzone';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import onboardingService, { type OnboardingFormData } from '@/services/onboardingService';
import { Download, Upload, FileText, Check, Loader2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const CandidateOnboardingForm: React.FC = () => {
  const { token: tokenFromParams } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [signedDocuments, setSignedDocuments] = useState<File[]>([]);

  // Token can come from URL params or query string
  const token = useMemo(() => {
    return tokenFromParams || searchParams.get('token') || '';
  }, [tokenFromParams, searchParams]);

  // Form data
  const [formData, setFormData] = useState({
    personalInfo: {
      fullName: '',
      dateOfBirth: '',
      ssn: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      phone: '',
    },
    emergencyContact: {
      name: '',
      relationship: '',
      phone: '',
      email: '',
    },
    bankDetails: {
      bankName: '',
      accountNumber: '',
      routingNumber: '',
    },
    taxInfo: {
      filingStatus: '',
      dependents: '',
    },
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['onboarding-form', token],
    queryFn: () => onboardingService.getFormByToken(token),
    enabled: Boolean(token),
  });

  const submitMutation = useMutation({
    mutationFn: (data: { formData: any; signedDocuments?: File[] }) =>
      onboardingService.submitForm(token, data.formData, data.signedDocuments),
    onSuccess: () => {
      toast({
        title: 'Form submitted successfully!',
        description: 'Thank you for completing your onboarding.',
      });
      // Show success state
      setTimeout(() => {
        navigate('/');
      }, 3000);
    },
    onError: (error: any) => {
      toast({
        title: 'Submission failed',
        description: error?.response?.data?.error || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      setSignedDocuments((prev) => [...prev, ...acceptedFiles]);
    },
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    multiple: true,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleInputChange = (section: string, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value,
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMutation.mutate({
      formData,
      signedDocuments: signedDocuments.length > 0 ? signedDocuments : undefined,
    });
  };

  const removeSignedDocument = (index: number) => {
    setSignedDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-2xl w-full space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-lg w-full p-6 text-center space-y-3">
          <p className="text-lg font-semibold">Form link invalid or expired</p>
          <p className="text-sm text-muted-foreground">
            Please contact your recruiter to request a new onboarding form link.
          </p>
        </Card>
      </div>
    );
  }

  const formDataFromQuery = data as OnboardingFormData;
  const isSubmitted = formDataFromQuery.submission.status === 'SUBMITTED';

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted px-4 py-10">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-semibold">Form Submitted Successfully!</h1>
            <p className="text-muted-foreground">
              Thank you for completing your onboarding form. We'll review your submission and get back to you soon.
            </p>
            <p className="text-sm text-muted-foreground">
              Submitted on {formDataFromQuery.submission.submittedAt ? new Date(formDataFromQuery.submission.submittedAt).toLocaleDateString() : 'N/A'}
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <Card className="p-6 space-y-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Onboarding Form</p>
          <h1 className="text-2xl font-semibold">{formDataFromQuery.job.title}</h1>
          <p className="text-sm text-muted-foreground">
            Hello {formDataFromQuery.candidate.name}, please complete the onboarding form below.
          </p>
        </Card>

        {/* Documents Section */}
        {formDataFromQuery.documents.length > 0 && (
          <Card className="p-6 space-y-4">
            <div>
              <h2 className="text-lg font-semibold mb-1">Documents to Review</h2>
              <p className="text-sm text-muted-foreground">
                Please review and download the following documents. You'll need to sign and upload them below.
              </p>
            </div>
            <div className="space-y-2">
              {formDataFromQuery.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.type.replace('_', ' ')} • {formatFileSize(doc.size)}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href={doc.url} target="_blank" rel="noreferrer" download>
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold">Personal Information</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.personalInfo.fullName}
                  onChange={(e) => handleInputChange('personalInfo', 'fullName', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.personalInfo.dateOfBirth}
                  onChange={(e) => handleInputChange('personalInfo', 'dateOfBirth', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ssn">SSN *</Label>
                <Input
                  id="ssn"
                  value={formData.personalInfo.ssn}
                  onChange={(e) => handleInputChange('personalInfo', 'ssn', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.personalInfo.phone}
                  onChange={(e) => handleInputChange('personalInfo', 'phone', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.personalInfo.address}
                  onChange={(e) => handleInputChange('personalInfo', 'address', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.personalInfo.city}
                  onChange={(e) => handleInputChange('personalInfo', 'city', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Input
                  id="state"
                  value={formData.personalInfo.state}
                  onChange={(e) => handleInputChange('personalInfo', 'state', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zipCode">ZIP Code *</Label>
                <Input
                  id="zipCode"
                  value={formData.personalInfo.zipCode}
                  onChange={(e) => handleInputChange('personalInfo', 'zipCode', e.target.value)}
                  required
                />
              </div>
            </div>
          </Card>

          {/* Emergency Contact */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold">Emergency Contact</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="emergencyName">Name *</Label>
                <Input
                  id="emergencyName"
                  value={formData.emergencyContact.name}
                  onChange={(e) => handleInputChange('emergencyContact', 'name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="relationship">Relationship *</Label>
                <Input
                  id="relationship"
                  value={formData.emergencyContact.relationship}
                  onChange={(e) => handleInputChange('emergencyContact', 'relationship', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyPhone">Phone *</Label>
                <Input
                  id="emergencyPhone"
                  type="tel"
                  value={formData.emergencyContact.phone}
                  onChange={(e) => handleInputChange('emergencyContact', 'phone', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyEmail">Email</Label>
                <Input
                  id="emergencyEmail"
                  type="email"
                  value={formData.emergencyContact.email}
                  onChange={(e) => handleInputChange('emergencyContact', 'email', e.target.value)}
                />
              </div>
            </div>
          </Card>

          {/* Bank Details */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold">Bank Details</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name *</Label>
                <Input
                  id="bankName"
                  value={formData.bankDetails.bankName}
                  onChange={(e) => handleInputChange('bankDetails', 'bankName', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number *</Label>
                <Input
                  id="accountNumber"
                  value={formData.bankDetails.accountNumber}
                  onChange={(e) => handleInputChange('bankDetails', 'accountNumber', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="routingNumber">Routing Number *</Label>
                <Input
                  id="routingNumber"
                  value={formData.bankDetails.routingNumber}
                  onChange={(e) => handleInputChange('bankDetails', 'routingNumber', e.target.value)}
                  required
                />
              </div>
            </div>
          </Card>

          {/* Tax Information */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-semibold">Tax Information</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="filingStatus">Filing Status *</Label>
                <Input
                  id="filingStatus"
                  value={formData.taxInfo.filingStatus}
                  onChange={(e) => handleInputChange('taxInfo', 'filingStatus', e.target.value)}
                  placeholder="Single, Married, etc."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dependents">Number of Dependents</Label>
                <Input
                  id="dependents"
                  type="number"
                  value={formData.taxInfo.dependents}
                  onChange={(e) => handleInputChange('taxInfo', 'dependents', e.target.value)}
                />
              </div>
            </div>
          </Card>

          {/* Signed Documents Upload */}
          <Card className="p-6 space-y-4">
            <div>
              <h2 className="text-lg font-semibold mb-1">Upload Signed Documents</h2>
              <p className="text-sm text-muted-foreground">
                Upload signed copies of the documents you downloaded above.
              </p>
            </div>
            <div
              {...getRootProps()}
              className={cn(
                'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
                isDragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/25 hover:border-primary/50'
              )}
            >
              <input {...getInputProps()} />
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              {isDragActive ? (
                <p className="text-sm font-medium">Drop the files here...</p>
              ) : (
                <>
                  <p className="text-sm font-medium mb-1">Drag & drop signed documents here</p>
                  <p className="text-xs text-muted-foreground mb-2">or click to browse</p>
                  <Badge variant="outline" className="text-xs">
                    PDF, DOC, DOCX (max 10MB each)
                  </Badge>
                </>
              )}
            </div>
            {signedDocuments.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Uploaded Documents ({signedDocuments.length})</p>
                {signedDocuments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSignedDocument(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end gap-3">
            <Button
              type="submit"
              disabled={submitMutation.isPending}
              size="lg"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Form
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateOnboardingForm;

