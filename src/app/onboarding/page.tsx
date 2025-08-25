'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn, generateUsername, debounce } from '@/lib/utils'
import { Zap, Code, Briefcase, Shield, Star, User, Palette } from 'lucide-react'

const WEB3_CATEGORIES = [
  { id: 'smart-contract', name: 'Smart Contract Development', icon: Code },
  { id: 'defi', name: 'DeFi Development', icon: Zap },
  { id: 'nft', name: 'NFT Development', icon: Palette },
  { id: 'web3-frontend', name: 'Web3 Frontend', icon: User },
  { id: 'tokenomics', name: 'Tokenomics', icon: Star },
  { id: 'blockchain-architecture', name: 'Blockchain Architecture', icon: Shield },
  { id: 'dao', name: 'DAO Development', icon: Briefcase },
  { id: 'gamefi', name: 'GameFi Development', icon: Zap },
  { id: 'security', name: 'Web3 Security', icon: Shield },
  { id: 'metaverse', name: 'Metaverse Development', icon: User },
]

const AVATARS = [
  '/avatars/blockchain-architect.png',
  '/avatars/crypto-artist.png',
  '/avatars/cyberpunk-dev.png',
  '/avatars/dao-governance.png',
  '/avatars/defi-trader.png',
  '/avatars/gamefi-designer.png',
  '/avatars/metaverse-dev.png',
  '/avatars/nft-creator.png',
  '/avatars/rpc-engineer.png',
  '/avatars/smart-contract-dev.png',
  '/avatars/solana-validator.png',
  '/avatars/tokenomics-expert.png',
  '/avatars/web3-marketing.png',
  '/avatars/web3-security.png',
  '/avatars/web3-ui-designer.png',
]

export default function OnboardingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [checkingUsername, setCheckingUsername] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    bio: '',
    role: '' as 'FREELANCER' | 'HIRER' | '',
    categories: [] as string[],
    avatarUrl: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.id !== 'new-user') {
      router.push('/')
    }
  }, [session, status, router])

  const checkUsername = debounce(async (username: string) => {
    if (username.length < 3) {
      setUsernameAvailable(null)
      return
    }

    setCheckingUsername(true)
    try {
      const response = await fetch('/api/users/check-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      })

      if (!response.ok) {
        setUsernameAvailable(null)
        return
      }

      const data = await response.json()
      setUsernameAvailable(data.available)
    } catch {
      setUsernameAvailable(null)
    } finally {
      setCheckingUsername(false)
    }
  }, 500)

  useEffect(() => {
    if (formData.username) {
      checkUsername(formData.username)
    }
  }, [formData.username])

  useEffect(() => {
    if (formData.name && !formData.username) {
      setFormData(prev => ({ ...prev, username: generateUsername(prev.name) }))
    }
  }, [formData.name, formData.username])

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {}

    if (stepNumber === 1) {
      if (!formData.name.trim()) newErrors.name = 'Name is required'
      if (!formData.username.trim()) newErrors.username = 'Username is required'
      if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters'
      if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) newErrors.username = 'Only letters, numbers, underscores allowed'
      if (usernameAvailable === false) newErrors.username = 'Username is taken'
      if (!formData.role) newErrors.role = 'Please select a role'
    }

    if (stepNumber === 2 && formData.role === 'FREELANCER') {
      if (formData.categories.length === 0) newErrors.categories = 'Select at least one category'
      if (!formData.avatarUrl) newErrors.avatarUrl = 'Choose an avatar'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
  setStep((prev) => Math.min(prev + 1, 3))
}

  const handleSubmit = async () => {
    if (!validateStep(step)) return
    setLoading(true)
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          walletAddress: session?.user.walletAddress,
        }),
      })
      if (response.ok) {
        const dashboardPath = formData.role === 'FREELANCER'
          ? '/dashboard/freelancer'
          : '/dashboard/hirer'
        router.push(dashboardPath)
      } else {
        const error = await response.json()
        setErrors({ submit: error.error || 'Failed to create account' })
      }
    } catch {
      setErrors({ submit: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const toggleCategory = (categoryId: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter(id => id !== categoryId)
        : prev.categories.length < 3
        ? [...prev.categories, categoryId]
        : prev.categories
    }))
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#1E293B]">
      <div className="flex w-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl">
        
        {/* Left Column */}
        <div className="w-1/2 p-10 flex flex-col justify-center text-white bg-gradient-to-br from-blue-700 to-indigo-900">
          <div className="flex items-center mb-8">
            <Zap className="h-10 w-10 text-white mr-3" />
            <span className="text-4xl font-extrabold">TaskFi</span>
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Success starts here
          </h1>
          <ul className="space-y-4 text-lg font-medium">
            <li className="flex items-center"><span className="mr-3 text-2xl">✔</span> Access elite Web3 talent worldwide</li>
            <li className="flex items-center"><span className="mr-3 text-2xl">✔</span> Verified skills & secure smart contract payments</li>
            <li className="flex items-center"><span className="mr-3 text-2xl">✔</span> Grow your decentralized career or team</li>
          </ul>
        </div>

        {/* Right Column */}
        <div className="w-1/2 p-8 bg-[#181D2C] text-white flex flex-col justify-center">
          <Card className="w-full bg-transparent border-none text-white">
            <CardHeader className="mb-8">
              <CardTitle className="text-2xl font-semibold mb-2">Create your account</CardTitle>
              <CardDescription className="text-gray-400 text-sm">
                {step === 1
                  ? 'Tell us a bit about yourself to get started'
                  : 'Almost there! Select your expertise and avatar'}
              </CardDescription>
            </CardHeader>
            <CardContent>

              {/* Step Progress Indicator */}
            <div className="flex justify-center space-x-2 mb-6">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={cn(
                    "h-1.5 w-12 rounded-full transition-colors duration-300",
                    step >= s ? "bg-blue-600" : "bg-gray-600"
                  )}
                />
              ))}
            </div>

              
              {step === 1 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm mb-2 text-gray-400">Full Name</label>
                      <Input
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-[#2A3143] border-none text-white placeholder:text-gray-500 rounded-lg py-3 px-4"
                      />
                      {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <label className="block text-sm mb-2 text-gray-400">Username</label>
                      <Input
                        placeholder="Choose a username"
                        value={formData.username}
                        onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                        className="w-full bg-[#2A3143] border-none text-white placeholder:text-gray-500 rounded-lg py-3 px-4"
                      />
                      {checkingUsername && <p className="text-xs text-gray-400 mt-1">Checking...</p>}
                      {usernameAvailable === true && <p className="text-xs text-green-400 mt-1">Available</p>}
                      {usernameAvailable === false && <p className="text-xs text-red-400 mt-1">Taken</p>}
                      {errors.username && <p className="text-xs text-red-400 mt-1">{errors.username}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm mb-2 text-gray-400">Bio (Optional)</label>
                    <textarea
                      className="w-full min-h-[80px] bg-[#2A3143] border-none text-white placeholder:text-gray-500 rounded-lg py-3 px-4 resize-none"
                      placeholder="Tell us about yourself..."
                      value={formData.bio}
                      onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      maxLength={500}
                    />
                    <p className="text-xs text-right text-gray-500 mt-1">
                      {formData.bio.length}/500 characters
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm mb-4 text-gray-400">Registering as </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, role: 'FREELANCER' }))}
                        className={cn(
                          'p-5 rounded-xl border-2 transition-all text-left flex flex-col',
                          formData.role === 'FREELANCER'
                            ? 'border-blue-600 bg-blue-900 text-white shadow-lg'
                            : 'border-gray-700 bg-[#2A3143] text-gray-300 hover:border-blue-500'
                        )}
                      >
                        <Code className="h-7 w-7 text-blue-400 mb-2" />
                        <h3 className="font-semibold text-lg">Freelancer</h3>
                        <p className="text-sm text-gray-400">I want to offer Web3 services</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, role: 'HIRER' }))}
                        className={cn(
                          'p-5 rounded-xl border-2 transition-all text-left flex flex-col',
                          formData.role === 'HIRER'
                            ? 'border-blue-600 bg-blue-900 text-white shadow-lg'
                            : 'border-gray-700 bg-[#2A3143] text-gray-300 hover:border-blue-500'
                        )}
                      >
                        <Briefcase className="h-7 w-7 text-blue-400 mb-2" />
                        <h3 className="font-semibold text-lg">Hirer</h3>
                        <p className="text-sm text-gray-400">I want to hire talent</p>
                      </button>
                    </div>
                    {errors.role && <p className="text-xs text-red-400 mt-1">{errors.role}</p>}
                  </div>
                </div>
              )}
              {/* Step 2 - Skillset */}
              {step === 2 && (
                <div className="space-y-6">
                  {formData.role === 'FREELANCER' && (
                    <div>
                      <label className="block text-sm mb-2 text-gray-400">
                        Select your expertise (up to 3)
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {WEB3_CATEGORIES.map((cat) => {
                          const Icon = cat.icon
                          const selected = formData.categories.includes(cat.id)
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => toggleCategory(cat.id)}
                              disabled={!selected && formData.categories.length >= 3}
                              className={cn(
                                'p-4 rounded-lg border-2 flex flex-col text-left',
                                selected
                                  ? 'border-blue-600 bg-blue-900 text-white shadow'
                                  : 'border-gray-700 bg-[#2A3143] text-gray-300 hover:border-blue-500',
                                !selected && formData.categories.length >= 3 &&
                                  'opacity-50 cursor-not-allowed'
                              )}
                            >
                              <Icon className="h-5 w-5 mb-2 text-blue-400" />
                              <span className="text-sm">{cat.name}</span>
                            </button>
                          )
                        })}
                      </div>
                      {errors.categories && (
                        <p className="text-xs text-red-400 mt-1">{errors.categories}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Step 3 - Avatar */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm mb-2 text-gray-400">
                      Choose your avatar {formData.role === 'HIRER' && '(optional)'}
                    </label>
                    <div className="grid grid-cols-5 gap-3">
                      {AVATARS.map((avatar, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({ ...prev, avatarUrl: avatar }))
                          }
                          className={cn(
                            'aspect-square rounded-full border-2 overflow-hidden',
                            formData.avatarUrl === avatar
                              ? 'border-blue-600 ring-2 ring-blue-500'
                              : 'border-gray-700 hover:border-blue-500'
                          )}
                        >
                          <img
                            src={avatar}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                    {errors.avatarUrl && (
                      <p className="text-xs text-red-400 mt-1">{errors.avatarUrl}</p>
                    )}
                  </div>
                </div>
              )}

              

              {errors.submit && <p className="text-sm text-red-400 mt-4">{errors.submit}</p>}

              <div className="flex justify-between pt-6">
                {step > 1 && (
                  <Button
                    variant="outline"
                    onClick={() => setStep(step - 1)}
                    disabled={loading}
                    className="px-6 py-3 rounded-lg border bg-gray-800 text-gray-300 hover:bg-blue-600"
                  >
                    Back
                  </Button>
                )}
                <Button
                  onClick={step === 3 ? handleSubmit : handleNext}
                  disabled={loading}
                  className="ml-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold"
                >
                  {loading ? 'Processing...' : step === 3 ? 'Complete Setup' : 'Next'}
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
