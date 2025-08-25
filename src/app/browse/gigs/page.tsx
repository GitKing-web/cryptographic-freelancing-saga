'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Search, Filter, Clock, DollarSign, User, Star, Eye, ShoppingCart, Briefcase, Award } from 'lucide-react'


// Interfaces remain unchanged from your original code
interface GigPackage {
  name: string
  description: string
  price: number
  deliveryTime: number
  revisions: number
  features: string[]
}

interface Gig {
  id: string
  title: string
  description: string
  deliverables: string[]
  packages: GigPackage[]
  gallery: string[]
  tags: string[]
  status: string
  viewCount: number
  orderCount: number
  rating: number
  freelancer: {
    id: string
    name: string
    username: string
    avatarUrl: string
    rating: number
    isVerified: boolean
    totalEarned: number
  }
  category: {
    id: string
    name: string
    icon: string
  }
  createdAt: string
}

interface Category {
  id: string
  name: string
  icon: string
}

export default function BrowseGigsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [gigs, setGigs] = useState<Gig[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [sortBy, setSortBy] = useState('popular')
  const [deliveryTime, setDeliveryTime] = useState('')

  // Logic hooks remain unchanged
  useEffect(() => {
    fetchGigs()
    fetchCategories()
  }, [searchTerm, selectedCategory, priceMin, priceMax, sortBy, deliveryTime])

  // All functions (fetchGigs, fetchCategories, handlePurchaseGig, etc.) remain unchanged
  const fetchGigs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search: searchTerm,
        category: selectedCategory,
        priceMin: priceMin,
        priceMax: priceMax,
        sortBy: sortBy,
        deliveryTime: deliveryTime,
        status: 'ACTIVE'
      })
      
      const response = await fetch(`/api/gigs?${params}`)
      if (response.ok) {
        const data = await response.json()
        setGigs(data.gigs || [])
      }
    } catch (error) {
      console.error('Failed to fetch gigs:', error)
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

  const handlePurchaseGig = async (gigId: string, packageIndex: number = 0) => {
    if (!session?.user) {
      router.push('/')
      return
    }

    if (session.user.role !== 'HIRER') {
      alert('Only hirers can purchase gigs')
      return
    }

    router.push(`/gigs/${gigId}/purchase?package=${packageIndex}`)
  }
  
  const getStartingPrice = (packages: GigPackage[]) => {
    if (!packages || packages.length === 0) return 0
    return Math.min(...packages.map(pkg => pkg.price))
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('')
    setPriceMin('')
    setPriceMax('')
    setDeliveryTime('')
    setSortBy('popular')
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Elite Gigs Marketplace
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Browse through {gigs.length} word class web3 services available.
              </p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => router.push('/browse/jobs')} 
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors font-medium"
              >
                Browse Jobs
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
                      placeholder="Service, skill, etc."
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

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Price Range ($)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={priceMin}
                      onChange={(e) => setPriceMin(e.target.value)}
                      placeholder="Min"
                      className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-gray-900 dark:focus:ring-white transition"
                    />
                    <input
                      type="number"
                      value={priceMax}
                      onChange={(e) => setPriceMax(e.target.value)}
                      placeholder="Max"
                      className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-gray-900 dark:focus:ring-white transition"
                    />
                  </div>
                </div>
                
                 {/* Delivery Time */}
                <div>
                  <label htmlFor="delivery" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Delivery Time
                  </label>
                  <select
                    id="delivery"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-1 focus:ring-gray-900 dark:focus:ring-white transition"
                  >
                    <option value="">Any Time</option>
                    <option value="1">Up to 1 day</option>
                    <option value="3">Up to 3 days</option>
                    <option value="7">Up to 7 days</option>
                  </select>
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
                    <option value="popular">Most Popular</option>
                    <option value="newest">Newest</option>
                    <option value="price_high">Highest Price</option>
                    <option value="price_low">Lowest Price</option>
                    <option value="rating">Highest Rated</option>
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

            {/* Market Insights */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                Market Insights
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200/50 dark:border-blue-800/50">
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2">
                    🛍️ Total Gigs
                  </span>
                  <span className="font-bold text-blue-800 dark:text-blue-200 text-lg">{gigs.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200/50 dark:border-emerald-800/50">
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    💰 Average Price
                  </span>
                  <span className="font-bold text-emerald-800 dark:text-emerald-200 text-lg">
                    ${gigs.length > 0 ? (gigs.reduce((sum, gig) => sum + getStartingPrice(gig.packages), 0) / gigs.length).toFixed(0) : '0'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-200/50 dark:border-yellow-800/50">
                  <span className="text-sm font-medium text-yellow-700 dark:text-yellow-300 flex items-center gap-2">
                    ⭐ Top Rated
                  </span>
                  <span className="font-bold text-yellow-800 dark:text-yellow-200 text-lg">
                    {gigs.filter(gig => gig.rating >= 4.5).length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Gigs List */}
          <div className="lg:col-span-3 space-y-6">
            {loading ? (
              <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading gigs...</div>
            ) : gigs.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 py-12 text-center">
                <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  No Gigs Found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  Try adjusting your filters or check back later for new services.
                </p>
                <button 
                  onClick={clearFilters}
                  className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 rounded-md transition-colors font-medium"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              gigs.map((gig) => (
                <div 
                  key={gig.id} 
                  className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      {/* Gig Image and Title */}
                      <div className="flex items-start gap-4">
                         <img 
                            src={gig.gallery[0] || `https://via.placeholder.com/150/E0E7FF/818CF8?text=${gig.category.icon}`} 
                            alt={gig.title} 
                            className="w-20 h-20 rounded-md object-cover hidden sm:block"
                         />
                         <div>
                            <h3 
                                className="text-xl font-bold text-gray-900 dark:text-white hover:underline cursor-pointer"
                                onClick={() => router.push(`/gigs/${gig.id}`)}
                            >
                                {gig.title}
                            </h3>
                             <p className="text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                                {gig.description}
                            </p>
                         </div>
                      </div>
                    </div>
                    <div className="text-left sm:text-right flex-shrink-0">
                       <div className="text-sm text-gray-500 dark:text-gray-400">
                        Starting At
                      </div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        ${getStartingPrice(gig.packages).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 my-4">
                    {gig.tags.slice(0, 4).map((tag, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 px-3 py-1 rounded-full text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                     {gig.tags.length > 4 && (
                      <span className="text-gray-500 dark:text-gray-400 text-xs font-medium bg-gray-50 dark:bg-gray-700/50 px-3 py-1 rounded-full">
                        +{gig.tags.length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-2">
                            <img src={gig.freelancer.avatarUrl || '/default-avatar.png'} alt={gig.freelancer.name} className="w-8 h-8 rounded-full"/>
                            <span className="font-medium text-gray-800 dark:text-gray-200">{gig.freelancer.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="font-medium">{gig.rating.toFixed(1)} ({gig.orderCount})</span>
                        </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => router.push(`/gigs/${gig.id}`)}
                        className="w-full sm:w-auto text-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md transition-colors font-medium text-sm"
                      >
                        Details
                      </button>
                      {session?.user?.role === 'HIRER' && (
                        <button
                          onClick={() => handlePurchaseGig(gig.id)}
                          className="w-full sm:w-auto text-center px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 rounded-md transition-colors font-medium text-sm"
                        >
                          Order Now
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