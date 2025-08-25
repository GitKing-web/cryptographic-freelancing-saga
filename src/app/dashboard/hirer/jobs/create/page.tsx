'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { 
  Briefcase, 
  DollarSign, 
  Clock, 
  Users,
  Plus,
  X,
  ArrowLeft,
  Save,
  Eye,
  Calendar,
  MapPin
} from 'lucide-react'

const SKILL_REQUIREMENTS = [
  'Smart Contracts', 'DeFi', 'NFTs', 'Web3 Frontend', 'Solana Development',
  'React', 'TypeScript', 'Node.js', 'Python', 'Rust', 'Blockchain Architecture',
  'TokenEconomics', 'DAO Development', 'GameFi', 'Metaverse', 'Web3 Security',
  'API Integration', 'Database Design', 'UI/UX Design', 'Mobile Development'
]

const PROJECT_CATEGORIES = [
  { value: 'smart-contracts', label: 'Smart Contract Development' },
  { value: 'defi', label: 'DeFi Platform Development' },
  { value: 'nft', label: 'NFT Marketplace/Platform' },
  { value: 'dao', label: 'DAO Development' },
  { value: 'gamefi', label: 'GameFi Development' },
  { value: 'frontend', label: 'Web3 Frontend' },
  { value: 'backend', label: 'Backend Development' },
  { value: 'design', label: 'UI/UX Design' },
  { value: 'audit', label: 'Security Audit' },
  { value: 'consulting', label: 'Technical Consulting' }
]

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level', description: 'Looking for someone new to Web3' },
  { value: 'intermediate', label: 'Intermediate', description: '1-3 years Web3 experience' },
  { value: 'expert', label: 'Expert', description: '3+ years, proven track record' }
]

const PROJECT_DURATIONS = [
  { value: 'short', label: 'Short term', description: 'Less than 1 month' },
  { value: 'medium', label: 'Medium term', description: '1-3 months' },
  { value: 'long', label: 'Long term', description: '3+ months' }
]

export default function CreateJobPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const { toast } = useToast()
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    experienceLevel: '',
    projectDuration: '',
    budget: {
      type: 'fixed' as 'fixed' | 'hourly',
      amount: 0,
      hourlyRate: 0
    },
    deadline: '',
    location: 'remote',
    skillsRequired: [] as string[],
    requirements: '',
    deliverables: '',
    attachments: [] as string[]
  })
  
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [newSkill, setNewSkill] = useState('')

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.title.trim()) newErrors.title = 'Job title is required'
    if (!formData.description.trim()) newErrors.description = 'Job description is required'
    if (!formData.category) newErrors.category = 'Category is required'
    if (!formData.experienceLevel) newErrors.experienceLevel = 'Experience level is required'
    if (!formData.projectDuration) newErrors.projectDuration = 'Project duration is required'
    if (formData.budget.type === 'fixed' && formData.budget.amount <= 0) {
      newErrors.budget = 'Budget amount is required'
    }
    if (formData.budget.type === 'hourly' && formData.budget.hourlyRate <= 0) {
      newErrors.budget = 'Hourly rate is required'
    }
    if (formData.skillsRequired.length === 0) newErrors.skills = 'At least one skill is required'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSkillAdd = (skill: string) => {
    if (skill && !formData.skillsRequired.includes(skill)) {
      setFormData(prev => ({
        ...prev,
        skillsRequired: [...prev.skillsRequired, skill]
      }))
      setNewSkill('')
    }
  }

  const handleSkillRemove = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter(s => s !== skill)
    }))
  }

  const handleSubmit = async (isDraft = false) => {
    if (!isDraft && !validateForm()) return

    setLoading(true)
    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          status: isDraft ? 'draft' : 'open'
        })
      })

      if (response.ok) {
        const job = await response.json()
        toast({
          title: isDraft ? 'Draft Saved' : 'Job Posted',
          description: isDraft ? 'Your job has been saved as draft' : 'Your job is now live and accepting proposals',
          variant: 'default'
        })
        router.push('/dashboard/hirer')
      } else {
        const error = await response.json()
        setErrors({ submit: error.message || 'Failed to create job' })
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Post a New Job</h1>
          <p className="text-muted-foreground">Find the perfect Web3 talent for your project</p>
        </div>
      </div>

      {/* Main Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Job Details
              </CardTitle>
              <CardDescription>Describe your project clearly</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Job Title *</label>
                <Input
                  placeholder="e.g., Need DeFi Protocol Built on Solana"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  error={errors.title}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Project Description *</label>
                <Textarea
                  placeholder="Describe your project in detail. What are you building? What are your goals? What challenges do you need help with?"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={6}
                  className="resize-none"
                />
                {errors.description && (
                  <p className="text-xs text-destructive mt-1">{errors.description}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category *</label>
                  <select
                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="">Select a category</option>
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="text-xs text-destructive mt-1">{errors.category}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <select
                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  >
                    <option value="remote">Remote</option>
                    <option value="onsite">On-site</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Experience Level *</label>
                  <div className="space-y-2">
                    {EXPERIENCE_LEVELS.map((level) => (
                      <label key={level.value} className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="experienceLevel"
                          value={level.value}
                          checked={formData.experienceLevel === level.value}
                          onChange={(e) => setFormData(prev => ({ ...prev, experienceLevel: e.target.value }))}
                          className="mt-1"
                        />
                        <div>
                          <div className="font-medium">{level.label}</div>
                          <div className="text-xs text-muted-foreground">{level.description}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.experienceLevel && (
                    <p className="text-xs text-destructive mt-1">{errors.experienceLevel}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Project Duration *</label>
                  <div className="space-y-2">
                    {PROJECT_DURATIONS.map((duration) => (
                      <label key={duration.value} className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="projectDuration"
                          value={duration.value}
                          checked={formData.projectDuration === duration.value}
                          onChange={(e) => setFormData(prev => ({ ...prev, projectDuration: e.target.value }))}
                          className="mt-1"
                        />
                        <div>
                          <div className="font-medium">{duration.label}</div>
                          <div className="text-xs text-muted-foreground">{duration.description}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.projectDuration && (
                    <p className="text-xs text-destructive mt-1">{errors.projectDuration}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Required Skills *</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.skillsRequired.map((skill) => (
                    <Badge key={skill} variant="secondary" className="flex items-center gap-1">
                      {skill}
                      <X 
                        className="h-3 w-3 cursor-pointer hover:text-destructive" 
                        onClick={() => handleSkillRemove(skill)}
                      />
                    </Badge>
                  ))}
                </div>
                
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder="Add a required skill..."
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSkillAdd(newSkill)}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => handleSkillAdd(newSkill)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex flex-wrap gap-1">
                  {SKILL_REQUIREMENTS.filter(skill => !formData.skillsRequired.includes(skill)).map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => handleSkillAdd(skill)}
                      className="text-xs px-2 py-1 bg-muted hover:bg-muted/80 rounded transition-colors"
                    >
                      {skill}
                    </button>
                  ))}
                </div>
                {errors.skills && (
                  <p className="text-xs text-destructive mt-1">{errors.skills}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Budget & Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Budget & Timeline
              </CardTitle>
              <CardDescription>Set your project budget and deadline</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Budget Type *</label>
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-muted/50">
                    <input
                      type="radio"
                      name="budgetType"
                      value="fixed"
                      checked={formData.budget.type === 'fixed'}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        budget: { ...prev.budget, type: 'fixed' } 
                      }))}
                    />
                    <div>
                      <div className="font-medium">Fixed Price</div>
                      <div className="text-xs text-muted-foreground">One-time payment for the entire project</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-muted/50">
                    <input
                      type="radio"
                      name="budgetType"
                      value="hourly"
                      checked={formData.budget.type === 'hourly'}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        budget: { ...prev.budget, type: 'hourly' } 
                      }))}
                    />
                    <div>
                      <div className="font-medium">Hourly Rate</div>
                      <div className="text-xs text-muted-foreground">Pay per hour worked</div>
                    </div>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.budget.type === 'fixed' ? (
                  <div>
                    <label className="block text-sm font-medium mb-2">Project Budget (USDC) *</label>
                    <Input
                      type="number"
                      placeholder="1000"
                      value={formData.budget.amount || ''}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        budget: { ...prev.budget, amount: parseFloat(e.target.value) || 0 } 
                      }))}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium mb-2">Hourly Rate (USDC) *</label>
                    <Input
                      type="number"
                      placeholder="50"
                      value={formData.budget.hourlyRate || ''}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        budget: { ...prev.budget, hourlyRate: parseFloat(e.target.value) || 0 } 
                      }))}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-2">Project Deadline</label>
                  <Input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                  />
                </div>
              </div>
              {errors.budget && (
                <p className="text-xs text-destructive mt-1">{errors.budget}</p>
              )}
            </CardContent>
          </Card>

          {/* Additional Details */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Requirements</CardTitle>
              <CardDescription>Provide more context for freelancers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Specific Requirements</label>
                <Textarea
                  placeholder="Any specific requirements, technologies, or constraints? e.g., Must use Anchor framework, need mobile responsiveness, etc."
                  value={formData.requirements}
                  onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Expected Deliverables</label>
                <Textarea
                  placeholder="What should be delivered? e.g., Source code, documentation, deployment guide, tests, etc."
                  value={formData.deliverables}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliverables: e.target.value }))}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Preview Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Job Preview
              </CardTitle>
              <CardDescription>How freelancers will see your job</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <h3 className="font-semibold line-clamp-2">
                {formData.title || 'Your job title will appear here'}
              </h3>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span className="capitalize">{formData.location}</span>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-3">
                {formData.description || 'Your job description will appear here'}
              </p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Budget:</span>
                  <span className="font-medium">
                    {formData.budget.type === 'fixed' 
                      ? `$${formData.budget.amount || 0}` 
                      : `$${formData.budget.hourlyRate || 0}/hr`
                    }
                  </span>
                </div>
                
                {formData.experienceLevel && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Level:</span>
                    <span className="font-medium capitalize">
                      {EXPERIENCE_LEVELS.find(l => l.value === formData.experienceLevel)?.label}
                    </span>
                  </div>
                )}

                {formData.deadline && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Deadline:</span>
                    <span className="font-medium">
                      {new Date(formData.deadline).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              {formData.skillsRequired.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Skills Required:</p>
                  <div className="flex flex-wrap gap-1">
                    {formData.skillsRequired.slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {formData.skillsRequired.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{formData.skillsRequired.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <Button
                  onClick={() => handleSubmit(false)}
                  className="w-full"
                  loading={loading}
                >
                  <Briefcase className="h-4 w-4 mr-2" />
                  Post Job
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSubmit(true)}
                  className="w-full"
                  disabled={loading}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save as Draft
                </Button>
              </div>
              {errors.submit && (
                <p className="text-xs text-destructive mt-2">{errors.submit}</p>
              )}
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tips for Success</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>• Be specific about your requirements</p>
              <p>• Set realistic budgets and timelines</p>
              <p>• Include examples or references</p>
              <p>• Respond quickly to proposals</p>
              <p>• Clearly define success criteria</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}