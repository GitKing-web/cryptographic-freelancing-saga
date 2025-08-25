'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Search, Filter, Clock, DollarSign, User, Zap, Star, Eye, Users, Briefcase } from 'lucide-react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'


gsap.registerPlugin(ScrollTrigger)

// Interfaces remain unchanged from your original code
interface Job {
  id: string
  title: string
  description: string
  requirements: string[]
  budget: number
  deadline: string
  status: string
  isUrgent: boolean
  tags: string[]
  viewCount: number
  applicantCount: number
  hirer: {
    id: string
    name: string
    username: string
    avatarUrl: string
    rating: number
    isVerified: boolean
  }
  category: {
    id: string
    name: string
    icon: string // This can be mapped to an icon component if needed
  }
  createdAt: string
}

interface Category {
  id: string
  name: string
  icon: string
}

export default function BrowseJobsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [budgetMin, setBudgetMin] = useState('')
  const [budgetMax, setBudgetMax] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [showFilters, setShowFilters] = useState(false)

    // refs for animation
  const filterRef = useRef<HTMLDivElement>(null)
  const insightsRef = useRef<HTMLDivElement>(null)

  // Logic hooks remain unchanged
  useEffect(() => {
    fetchJobs()
    fetchCategories()
  }, [searchTerm, selectedCategory, budgetMin, budgetMax, sortBy])


  useEffect(() => {
    const filter = filterRef.current
    const insights = insightsRef.current

    if (filter && insights) {
      gsap.set(insights, { y: '100%', opacity: 0 })

      gsap.timeline({
        scrollTrigger: {
          trigger: filter,
          start: 'top top',
          end: '+=100%',
          scrub: true,
          pin: true,
        }
      })
      .to(filter, { y: '-100%', opacity: 0, ease: 'power2.inOut' })
      .to(insights, { y: '0%', opacity: 1, ease: 'power2.inOut' }, 0)
    }
  }, [])


  // All functions (fetchJobs, fetchCategories, handleApplyToJob, timeAgo, clearFilters) remain unchanged
  const fetchJobs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search: searchTerm,
        category: selectedCategory,
        budgetMin: budgetMin,
        budgetMax: budgetMax,
        sortBy: sortBy,
        status: 'OPEN'
      })
      
      const response = await fetch(`/api/jobs?${params}`)
      if (response.ok) {
        const data = await response.json()
        setJobs(data.jobs || [])
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    }
    setLoading(false)
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories || [])
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  const handleApplyToJob = async (jobId: string) => {
    if (!session?.user) {
      router.push('/')
      return
    }

    if (session.user.role !== 'FREELANCER') {
      alert('Only freelancers can apply to jobs')
      return
    }

    router.push(`/jobs/${jobId}/apply`)
  }

  const timeAgo = (date: string) => {
    const now = new Date()
    const posted = new Date(date)
    const diffInHours = Math.floor((now.getTime() - posted.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just posted'
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`
    return `${Math.floor(diffInDays / 7)}w ago`
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('')
    setBudgetMin('')
    setBudgetMax('')
    setSortBy('newest')
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Find Your Next Opportunity
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Browse through {jobs.length} open jobs and find your perfect match.
              </p>
            </div>
             <div className="flex gap-3">
              <button 
                onClick={() => router.push('/browse/gigs')} 
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors font-medium"
              >
                Browse Gigs
              </button>
              <button 
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 rounded-md transition-colors font-medium"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Filters
              </h3>
              <div className="space-y-4">
                {/* Search */}
                <div>
                  <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Search
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      id="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Title, skills, etc."
                      className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-gray-900 dark:focus:ring-white transition"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    id="category"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-gray-900 dark:focus:ring-white transition"
                  >
                    <option value="">All Categories</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Budget Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Budget Range ($)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(e.target.value)}
                      placeholder="Min"
                      className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-gray-900 dark:focus:ring-white transition"
                    />
                    <input
                      type="number"
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(e.target.value)}
                      placeholder="Max"
                      className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-gray-900 dark:focus:ring-white transition"
                    />
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <label htmlFor="sort" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Sort By
                  </label>
                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-0 focus:ring-gray-300 dark:focus:ring-white transition"
                  >
                    <option value="newest">Newest</option>
                    <option value="budget_high">Highest Budget</option>
                    <option value="budget_low">Lowest Budget</option>
                    <option value="deadline">Deadline Soon</option>
                    <option value="popular">Most Applications</option>
                  </select>
                </div>

                <button
                  onClick={clearFilters}
                  className="w-full text-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors font-medium text-sm"
                >
                  🗑️ Clear All Filters
                </button>
              </div>
            </div>

            {/* Premium Quick Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <span className="text-xl"></span>
                  Market Insights
                </h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200/50 dark:border-blue-800/50">
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2">
                    💼 Total Opportunities
                  </span>
                  <span className="font-bold text-blue-800 dark:text-blue-200 text-lg">{jobs.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200/50 dark:border-emerald-800/50">
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    💰 Average Budget
                  </span>
                  <span className="font-bold text-emerald-800 dark:text-emerald-200 text-lg">
                    ${jobs.length > 0 ? (jobs.reduce((sum, job) => sum + job.budget, 0) / jobs.length).toLocaleString() : '0'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200/50 dark:border-orange-800/50">
                  <span className="text-sm font-medium text-orange-700 dark:text-orange-300 flex items-center gap-2">
                    ⚡ Urgent Opportunities
                  </span>
                  <span className="font-bold text-orange-800 dark:text-orange-200 text-lg">
                    {jobs.filter(job => job.isUrgent).length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Jobs List */}
          <div className="lg:col-span-3 space-y-6">
            {loading ? (
               <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading jobs...</div>
            ) : jobs.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 py-12 text-center">
                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  No Jobs Found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  Try adjusting your filters or check back later for new opportunities.
                </p>
                <button 
                  onClick={clearFilters}
                  className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 rounded-md transition-colors font-medium"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              jobs.map((job) => (
                <div 
                  key={job.id} 
                  className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 
                          className="text-xl font-bold text-gray-900 dark:text-white hover:underline cursor-pointer"
                          onClick={() => router.push(`/jobs/${job.id}`)}
                        >
                          {job.title}
                        </h3>
                        {job.isUrgent && (
                          <span className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                            <Zap className="h-3 w-3" /> URGENT
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                        {job.description}
                      </p>
                    </div>
                    <div className="text-left sm:text-right flex-shrink-0">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        ${job.budget.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Fixed Price
                      </div>
                    </div>
                  </div>

                  {/* Tags & Skills */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.requirements.slice(0, 4).map((req, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 px-3 py-1 rounded-full text-xs font-medium"
                      >
                        {req}
                      </span>
                    ))}
                     {job.requirements.length > 4 && (
                      <span className="text-gray-500 dark:text-gray-400 text-xs font-medium bg-gray-50 dark:bg-gray-700/50 px-3 py-1 rounded-full">
                        +{job.requirements.length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-2">
                            <img src={job.hirer.avatarUrl || '/default-avatar.png'} alt={job.hirer.name} className="w-8 h-8 rounded-full"/>
                            <span className="font-medium text-gray-800 dark:text-gray-200">{job.hirer.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="font-medium">{job.hirer.rating.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{timeAgo(job.createdAt)}</span>
                        </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => router.push(`/jobs/${job.id}`)}
                        className="w-full sm:w-auto text-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors font-medium text-sm"
                      >
                        Details
                      </button>
                      {session?.user?.role === 'FREELANCER' && (
                        <button
                          onClick={() => handleApplyToJob(job.id)}
                          className="w-full sm:w-auto text-center px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 rounded-md transition-colors font-medium text-sm"
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}