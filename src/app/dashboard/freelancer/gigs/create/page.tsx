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
  Star,
  Plus,
  X,
  ArrowLeft,
  Save,
  Eye
} from 'lucide-react'

const SKILL_OPTIONS = [
  'Smart Contracts', 'DeFi', 'NFTs', 'Web3 Frontend', 'Solana Development',
  'React', 'TypeScript', 'Node.js', 'Python', 'Rust', 'Blockchain Architecture',
  'TokenEconomics', 'DAO Development', 'GameFi', 'Metaverse', 'Web3 Security',
  'API Integration', 'Database Design', 'UI/UX Design', 'Mobile Development'
]

const DELIVERY_OPTIONS = [
  { value: 1, label: '1 day' },
  { value: 3, label: '3 days' },
  { value: 7, label: '1 week' },
  { value: 14, label: '2 weeks' },
  { value: 30, label: '1 month' },
  { value: 60, label: '2 months' }
]

interface GigPackage {
  name: string
  description: string
  price: number
  deliveryDays: number
  features: string[]
}

export default function CreateGigPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const { toast } = useToast()
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    skills: [] as string[],
    images: [] as string[]
  })
  
  const [packages, setPackages] = useState<GigPackage[]>([
    { name: 'Basic', description: '', price: 0, deliveryDays: 3, features: [''] },
    { name: 'Standard', description: '', price: 0, deliveryDays: 7, features: [''] },
    { name: 'Premium', description: '', price: 0, deliveryDays: 14, features: [''] }
  ])
  
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [newSkill, setNewSkill] = useState('')

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.title.trim()) newErrors.title = 'Title is required'
    if (!formData.description.trim()) newErrors.description = 'Description is required'
    if (!formData.category) newErrors.category = 'Category is required'
    if (formData.skills.length === 0) newErrors.skills = 'At least one skill is required'
    
    // Validate at least one package has valid data
    const validPackages = packages.filter(pkg => 
      pkg.description.trim() && pkg.price > 0 && pkg.features.some(f => f.trim())
    )
    if (validPackages.length === 0) {
      newErrors.packages = 'At least one package must be completed'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSkillAdd = (skill: string) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }))
      setNewSkill('')
    }
  }

  const handleSkillRemove = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }))
  }

  const updatePackage = (index: number, field: keyof GigPackage, value: any) => {
    setPackages(prev => prev.map((pkg, i) => 
      i === index ? { ...pkg, [field]: value } : pkg
    ))
  }

  const addPackageFeature = (packageIndex: number) => {
    setPackages(prev => prev.map((pkg, i) => 
      i === packageIndex ? { ...pkg, features: [...pkg.features, ''] } : pkg
    ))
  }

  const updatePackageFeature = (packageIndex: number, featureIndex: number, value: string) => {
    setPackages(prev => prev.map((pkg, i) => 
      i === packageIndex ? {
        ...pkg,
        features: pkg.features.map((feature, j) => j === featureIndex ? value : feature)
      } : pkg
    ))
  }

  const removePackageFeature = (packageIndex: number, featureIndex: number) => {
    setPackages(prev => prev.map((pkg, i) => 
      i === packageIndex ? {
        ...pkg,
        features: pkg.features.filter((_, j) => j !== featureIndex)
      } : pkg
    ))
  }

  const handleSubmit = async (isDraft = false) => {
    if (!isDraft && !validateForm()) return

    setLoading(true)
    try {
      const response = await fetch('/api/gigs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          packages: packages.filter(pkg => pkg.description.trim() && pkg.price > 0),
          status: isDraft ? 'draft' : 'active'
        })
      })

      if (response.ok) {
        const gig = await response.json()
        toast({
          title: isDraft ? 'Draft Saved' : 'Gig Created',
          description: isDraft ? 'Your gig has been saved as draft' : 'Your gig is now live on the marketplace',
          variant: 'default'
        })
        router.push('/dashboard/freelancer')
      } else {
        const error = await response.json()
        setErrors({ submit: error.message || 'Failed to create gig' })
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
          <h1 className="text-3xl font-bold">Create New Gig</h1>
          <p className="text-muted-foreground">Share your skills and start earning</p>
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
                Gig Details
              </CardTitle>
              <CardDescription>Tell clients what you offer</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Gig Title *</label>
                <Input
                  placeholder="I will create a DeFi protocol on Solana..."
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  error={errors.title}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <Textarea
                  placeholder="Describe your service in detail. What will you deliver? What makes you the right choice?"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={6}
                  className="resize-none"
                />
                {errors.description && (
                  <p className="text-xs text-destructive mt-1">{errors.description}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Category *</label>
                <select
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                >
                  <option value="">Select a category</option>
                  <option value="smart-contracts">Smart Contracts</option>
                  <option value="defi">DeFi Development</option>
                  <option value="nft">NFT Development</option>
                  <option value="frontend">Web3 Frontend</option>
                  <option value="backend">Backend Development</option>
                  <option value="design">UI/UX Design</option>
                  <option value="consulting">Consulting</option>
                </select>
                {errors.category && (
                  <p className="text-xs text-destructive mt-1">{errors.category}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Skills & Technologies *</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.skills.map((skill) => (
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
                    placeholder="Add a skill..."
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
                  {SKILL_OPTIONS.filter(skill => !formData.skills.includes(skill)).map((skill) => (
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

          {/* Pricing Packages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Pricing Packages
              </CardTitle>
              <CardDescription>Create different service tiers for your clients</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {packages.map((pkg, packageIndex) => (
                  <Card key={pkg.name} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{pkg.name}</CardTitle>
                        <Star className={cn(
                          "h-4 w-4",
                          pkg.name === 'Premium' ? "text-yellow-500 fill-yellow-500" :
                          pkg.name === 'Standard' ? "text-blue-500 fill-blue-500" :
                          "text-green-500 fill-green-500"
                        )} />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Input
                          placeholder="Package description"
                          value={pkg.description}
                          onChange={(e) => updatePackage(packageIndex, 'description', e.target.value)}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-muted-foreground">Price (USDC)</label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={pkg.price || ''}
                            onChange={(e) => updatePackage(packageIndex, 'price', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Delivery</label>
                          <select
                            className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                            value={pkg.deliveryDays}
                            onChange={(e) => updatePackage(packageIndex, 'deliveryDays', parseInt(e.target.value))}
                          >
                            {DELIVERY_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs text-muted-foreground mb-2 block">Features included</label>
                        {pkg.features.map((feature, featureIndex) => (
                          <div key={featureIndex} className="flex items-center gap-2 mb-2">
                            <Input
                              placeholder="Feature description"
                              value={feature}
                              onChange={(e) => updatePackageFeature(packageIndex, featureIndex, e.target.value)}
                              className="text-sm"
                            />
                            {pkg.features.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removePackageFeature(packageIndex, featureIndex)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addPackageFeature(packageIndex)}
                          className="text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add Feature
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {errors.packages && (
                <p className="text-xs text-destructive mt-2">{errors.packages}</p>
              )}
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
                Preview
              </CardTitle>
              <CardDescription>How your gig will appear</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Gig Image</p>
              </div>
              <h3 className="font-semibold line-clamp-2">
                {formData.title || 'Your gig title will appear here'}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {formData.description || 'Your description will appear here'}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm">5.0</span>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">
                    ${packages[0].price > 0 ? packages[0].price : '--'}
                  </p>
                </div>
              </div>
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
                  Publish Gig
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
        </div>
      </div>
    </div>
  )
}