import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, X, Plus, Trash2, ArrowLeft, Upload } from 'lucide-react';
import { jobSchema, type JobFormData } from '@/lib/validations';
import { jobService } from '@/services/jobService';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

const JobForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [requiredSkillInput, setRequiredSkillInput] = useState('');
  const [preferredSkillInput, setPreferredSkillInput] = useState('');
  const [responsibilityInput, setResponsibilityInput] = useState('');
  const [benefitInput, setBenefitInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch job data if in edit mode
  const { data: jobData, isLoading: isLoadingJob } = useQuery({
    queryKey: ['job', id],
    queryFn: () => jobService.getJobById(id!),
    enabled: isEdit && Boolean(id),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<JobFormData>({
    resolver: zodResolver(jobSchema) as any,
    defaultValues: {
      title: '',
      description: '',
      department: '',
      location: '',
      work_location: 'HYBRID',
      job_type: 'FULL_TIME',
      experience_level: 'MID',
      salary_currency: 'USD',
      required_skills: [],
      preferred_skills: [],
      required_experience_years: 0,
      responsibilities: [],
      benefits: [],
      positions_available: 1,
      tags: [],
      source_method: 'PLATFORM',
    },
  });

  // Populate form when job data is loaded
  useEffect(() => {
    if (jobData && isEdit) {
      reset({
        title: jobData.title || '',
        description: jobData.description || '',
        department: jobData.department || '',
        location: jobData.location || '',
        work_location: jobData.work_location || 'HYBRID',
        job_type: jobData.job_type || 'FULL_TIME',
        experience_level: jobData.experience_level || 'MID',
        salary_currency: jobData.salary_currency || 'USD',
        salary_min: jobData.salary_min,
        salary_max: jobData.salary_max,
        required_skills: jobData.required_skills || [],
        preferred_skills: jobData.preferred_skills || [],
        required_experience_years: jobData.required_experience_years || 0,
        education_requirement: jobData.education_requirement || '',
        responsibilities: jobData.responsibilities || [],
        benefits: jobData.benefits || [],
        positions_available: jobData.positions_available || 1,
        tags: jobData.tags || [],
        source_method: jobData.source_method || 'PLATFORM',
      });
    }
  }, [jobData, isEdit, reset]);

  const requiredSkills = watch('required_skills') || [];
  const preferredSkills = watch('preferred_skills') || [];
  const responsibilities = watch('responsibilities') || [];
  const benefits = watch('benefits') || [];
  const tags = watch('tags') || [];

  const addRequiredSkill = () => {
    if (requiredSkillInput.trim()) {
      setValue('required_skills', [...requiredSkills, requiredSkillInput.trim()]);
      setRequiredSkillInput('');
    }
  };

  const removeRequiredSkill = (index: number) => {
    setValue('required_skills', requiredSkills.filter((_, i) => i !== index));
  };

  const addPreferredSkill = () => {
    if (preferredSkillInput.trim()) {
      setValue('preferred_skills', [...preferredSkills, preferredSkillInput.trim()]);
      setPreferredSkillInput('');
    }
  };

  const removePreferredSkill = (index: number) => {
    setValue('preferred_skills', preferredSkills.filter((_, i) => i !== index));
  };

  const addResponsibility = () => {
    if (responsibilityInput.trim()) {
      setValue('responsibilities', [...responsibilities, responsibilityInput.trim()]);
      setResponsibilityInput('');
    }
  };

  const removeResponsibility = (index: number) => {
    setValue('responsibilities', responsibilities.filter((_, i) => i !== index));
  };

  const addBenefit = () => {
    if (benefitInput.trim()) {
      setValue('benefits', [...benefits, benefitInput.trim()]);
      setBenefitInput('');
    }
  };

  const removeBenefit = (index: number) => {
    setValue('benefits', benefits.filter((_, i) => i !== index));
  };

  const addTag = () => {
    if (tagInput.trim()) {
      setValue('tags', [...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (index: number) => {
    setValue('tags', tags.filter((_, i) => i !== index));
  };

  // Create or update job mutation
  const createJobMutation = useMutation({
    mutationFn: (data: JobFormData) => jobService.createJob(data),
    onSuccess: () => {
      toast({
        title: 'Job created successfully',
        description: 'The job has been created and is ready to use.',
      });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      navigate('/jobs');
    },
    onError: (error: any) => {
      console.error('Error creating job:', error);
      toast({
        title: 'Failed to create job',
        description: error?.response?.data?.error || 'Please try again later.',
        variant: 'destructive',
      });
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: (data: JobFormData) => jobService.updateJob(id!, data),
    onSuccess: () => {
      toast({
        title: 'Job updated successfully',
        description: 'The job has been updated.',
      });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      queryClient.invalidateQueries({ queryKey: ['job-workflow', id] });
      navigate(`/jobs/${id}`);
    },
    onError: (error: any) => {
      console.error('Error updating job:', error);
      toast({
        title: 'Failed to update job',
        description: error?.response?.data?.error || 'Please try again later.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = async (data: JobFormData) => {
    if (isEdit) {
      updateJobMutation.mutate(data);
    } else {
      createJobMutation.mutate(data);
    }
  };

  const handleUploadJD = () => {
    // Trigger file input click
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // TODO: Implement JD parsing pipeline
      // For now, just show a toast message
      toast({
        title: 'File selected',
        description: `Selected file: ${file.name}. JD parsing pipeline will be implemented soon.`,
      });
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (isEdit && isLoadingJob) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-card border-b sticky top-16 z-40">
          <div className="max-w-[1200px] mx-auto px-6 py-4">
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
        <div className="max-w-[1200px] mx-auto px-6 py-6">
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1200px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/jobs')}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold">{isEdit ? 'Edit Job' : 'Create New Job'}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {isEdit ? 'Update job details' : 'Fill in the details to post a new job'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleUploadJD}
                className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors"
              >
                <Upload className="h-4 w-4" />
                Upload Job Description
              </button>
              <button
                onClick={handleSubmit(onSubmit)}
                disabled={createJobMutation.isPending || updateJobMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {(createJobMutation.isPending || updateJobMutation.isPending) ? 'Saving...' : (isEdit ? 'Update Job' : 'Create Job')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-[1200px] mx-auto px-6 py-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Job Title <span className="text-danger-600">*</span>
                </label>
                <input
                  {...register('title')}
                  type="text"
                  placeholder="e.g., Senior Full-Stack Developer"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.title && (
                  <p className="text-sm text-danger-600 mt-1">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Sourcing Strategy <span className="text-danger-600">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { value: 'PLATFORM', label: 'Platform Campaign', description: 'Distribute job posts across LinkedIn, Naukri, etc.' },
                    { value: 'SOURCING', label: 'AI Sourcing', description: 'Outbound automation with AI prospecting' },
                    { value: 'HYBRID', label: 'Platform + AI', description: 'Run job boards and AI sourcing together' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={cn(
                        'border rounded-xl p-3 cursor-pointer space-y-1',
                        watch('source_method') === option.value && 'border-primary bg-primary/5'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          value={option.value}
                          {...register('source_method')}
                          className="text-primary focus:ring-primary"
                        />
                        <span className="font-semibold">{option.label}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{option.description}</p>
                    </label>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Description <span className="text-danger-600">*</span>
                </label>
                <textarea
                  {...register('description')}
                  rows={6}
                  placeholder="Describe the role, team, and what makes this position unique..."
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.description && (
                  <p className="text-sm text-danger-600 mt-1">{errors.description.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Department <span className="text-danger-600">*</span>
                </label>
                <input
                  {...register('department')}
                  type="text"
                  placeholder="e.g., Engineering"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.department && (
                  <p className="text-sm text-danger-600 mt-1">{errors.department.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Location <span className="text-danger-600">*</span>
                </label>
                <input
                  {...register('location')}
                  type="text"
                  placeholder="e.g., San Francisco, CA"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.location && (
                  <p className="text-sm text-danger-600 mt-1">{errors.location.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Work Location <span className="text-danger-600">*</span>
                </label>
                <select
                  {...register('work_location')}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="REMOTE">Remote</option>
                  <option value="ONSITE">On-site</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Job Type <span className="text-danger-600">*</span>
                </label>
                <select
                  {...register('job_type')}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="FULL_TIME">Full-time</option>
                  <option value="PART_TIME">Part-time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERNSHIP">Internship</option>
                  <option value="TEMPORARY">Temporary</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Experience Level <span className="text-danger-600">*</span>
                </label>
                <select
                  {...register('experience_level')}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="ENTRY">Entry Level</option>
                  <option value="MID">Mid Level</option>
                  <option value="SENIOR">Senior</option>
                  <option value="LEAD">Lead</option>
                  <option value="EXECUTIVE">Executive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Positions Available <span className="text-danger-600">*</span>
                </label>
                <input
                  {...register('positions_available', { valueAsNumber: true })}
                  type="number"
                  min="1"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.positions_available && (
                  <p className="text-sm text-danger-600 mt-1">{errors.positions_available.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Compensation */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Compensation</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Minimum Salary</label>
                <input
                  {...register('salary_min', { valueAsNumber: true })}
                  type="number"
                  placeholder="80000"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.salary_min && (
                  <p className="text-sm text-danger-600 mt-1">{errors.salary_min.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Maximum Salary</label>
                <input
                  {...register('salary_max', { valueAsNumber: true })}
                  type="number"
                  placeholder="120000"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.salary_max && (
                  <p className="text-sm text-danger-600 mt-1">{errors.salary_max.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Currency</label>
                <select
                  {...register('salary_currency')}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Requirements */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Requirements</h2>
            <div className="space-y-4">
              {/* Required Skills */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Required Skills <span className="text-danger-600">*</span>
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={requiredSkillInput}
                    onChange={(e) => setRequiredSkillInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequiredSkill())}
                    placeholder="Type a skill and press Enter"
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addRequiredSkill}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {requiredSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeRequiredSkill(index)}
                        className="hover:text-danger-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                {errors.required_skills && (
                  <p className="text-sm text-danger-600 mt-1">{errors.required_skills.message}</p>
                )}
              </div>

              {/* Preferred Skills */}
              <div>
                <label className="block text-sm font-medium mb-2">Preferred Skills</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={preferredSkillInput}
                    onChange={(e) => setPreferredSkillInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addPreferredSkill())}
                    placeholder="Type a skill and press Enter"
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addPreferredSkill}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {preferredSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removePreferredSkill(index)}
                        className="hover:text-danger-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Years of Experience Required <span className="text-danger-600">*</span>
                </label>
                <input
                  {...register('required_experience_years', { valueAsNumber: true })}
                  type="number"
                  min="0"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {errors.required_experience_years && (
                  <p className="text-sm text-danger-600 mt-1">{errors.required_experience_years.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Education Requirement</label>
                <input
                  {...register('education_requirement')}
                  type="text"
                  placeholder="e.g., Bachelor's degree in Computer Science"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Responsibilities */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">
              Responsibilities <span className="text-danger-600">*</span>
            </h2>
            <div className="space-y-2">
              <div className="flex gap-2">
                <textarea
                  value={responsibilityInput}
                  onChange={(e) => setResponsibilityInput(e.target.value)}
                  placeholder="Enter a key responsibility..."
                  rows={2}
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addResponsibility}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 self-start"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <ul className="space-y-2">
                {responsibilities.map((resp, index) => (
                  <li key={index} className="flex items-start gap-2 p-3 bg-accent rounded-lg">
                    <span className="flex-1">{resp}</span>
                    <button
                      type="button"
                      onClick={() => removeResponsibility(index)}
                      className="p-1 hover:bg-danger-50 dark:hover:bg-danger-900/20 text-danger-600 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
              {errors.responsibilities && (
                <p className="text-sm text-danger-600 mt-1">{errors.responsibilities.message}</p>
              )}
            </div>
          </div>

          {/* Benefits */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Benefits & Perks</h2>
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit())}
                  placeholder="Type a benefit and press Enter"
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addBenefit}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {benefits.map((benefit, index) => (
                  <span
                    key={index}
                    className="flex items-center gap-2 px-3 py-1 bg-success-100 dark:bg-success-900/30 text-success-600 rounded-full"
                  >
                    {benefit}
                    <button
                      type="button"
                      onClick={() => removeBenefit(index)}
                      className="hover:text-danger-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Tags</h2>
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Type a tag and press Enter"
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="flex items-center gap-2 px-3 py-1 border rounded-full"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(index)}
                      className="hover:text-danger-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobForm;

