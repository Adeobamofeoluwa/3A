import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSettings } from '../context/SettingsContext'
import { getVisitorId } from '../lib/visitor'
import type { Work, WorkLike, WorkReview } from '../lib/types'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WorkCard from '../components/WorkCard'
import WorkModal from '../components/WorkModal'
import { Search, X, Loader2, ArrowLeft, Check } from 'lucide-react'

type SortOption = 'featured' | 'newest' | 'price-low' | 'price-high' | 'title'

export default function GalleryPage() {
  const { settings, loading } = useSettings()
  const primary = settings?.primary_color || '#8B6F47'
  const secondary = settings?.secondary_color || '#3E2C1C'

  const [works, setWorks] = useState<Work[]>([])
  const [likes, setLikes] = useState<Record<string, boolean>>({})
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({})
  const [loadingWorks, setLoadingWorks] = useState(true)
  const [selectedWork, setSelectedWork] = useState<Work | null>(null)
  const [reviewsForWork, setReviewsForWork] = useState<WorkReview[]>([])
  const visitorId = getVisitorId()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([])
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000])
  const [sortBy, setSortBy] = useState<SortOption>('featured')

  useEffect(() => {
    fetchWorks()
    fetchLikes()
  }, [])

  async function fetchWorks() {
    const { data, error } = await supabase
      .from('works')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (!error && data) {
      setWorks(data as Work[])
    }
    setLoadingWorks(false)
  }

  async function fetchLikes() {
    const [{ data: myLikes }, { data: allLikes }] = await Promise.all([
      supabase.from('work_likes').select('work_id').eq('visitor_id', visitorId),
      supabase.from('work_likes').select('work_id'),
    ])

    const likedMap: Record<string, boolean> = {}
    if (myLikes) {
      ;(myLikes as WorkLike[]).forEach((l) => {
        likedMap[l.work_id] = true
      })
    }

    const countMap: Record<string, number> = {}
    if (allLikes) {
      ;(allLikes as WorkLike[]).forEach((l) => {
        countMap[l.work_id] = (countMap[l.work_id] || 0) + 1
      })
    }

    setLikes(likedMap)
    setLikeCounts(countMap)
  }

  async function toggleLike(workId: string) {
    if (likes[workId]) {
      await supabase.from('work_likes').delete().eq('work_id', workId).eq('visitor_id', visitorId)
      setLikes((prev) => ({ ...prev, [workId]: false }))
      setLikeCounts((prev) => ({ ...prev, [workId]: Math.max((prev[workId] || 1) - 1, 0) }))
    } else {
      await supabase.from('work_likes').insert({ work_id: workId, visitor_id: visitorId })
      setLikes((prev) => ({ ...prev, [workId]: true }))
      setLikeCounts((prev) => ({ ...prev, [workId]: (prev[workId] || 0) + 1 }))
    }
  }

  function parsePrice(priceStr: string | null): number | null {
    if (!priceStr) return null
    const match = priceStr.replace(/,/g, '').match(/[\d.]+/)
    return match ? parseFloat(match[0]) : null
  }

  const categories = useMemo(() => {
    const cats = new Set<string>()
    works.forEach((w) => { if (w.category) cats.add(w.category) })
    return Array.from(cats).sort()
  }, [works])

  const materials = useMemo(() => {
    const mats = new Set<string>()
    works.forEach((w) => {
      if (w.material) {
        w.material.split(/[,/]/).forEach((m) => {
          const trimmed = m.trim()
          if (trimmed) mats.add(trimmed)
        })
      }
    })
    return Array.from(mats).sort()
  }, [works])

  const statuses = useMemo(() => {
    const stats = new Set<string>()
    works.forEach((w) => { if (w.status) stats.add(w.status) })
    return Array.from(stats).sort()
  }, [works])

  const priceBounds = useMemo(() => {
    let min = 0
    let max = 100000
    let foundAny = false
    works.forEach((w) => {
      const p = parsePrice(w.price)
      if (p !== null) {
        foundAny = true
        if (p < min) min = p
        if (p > max) max = p
      }
    })
    if (!foundAny) return { min: 0, max: 100000 }
    return { min: Math.floor(min), max: Math.ceil(max) }
  }, [works])

  useEffect(() => {
    setPriceRange([priceBounds.min, priceBounds.max])
  }, [priceBounds.min, priceBounds.max])

  const filteredWorks = useMemo(() => {
    let result = works.filter((w) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(w.category || '')) {
        return false
      }
      if (selectedMaterials.length > 0) {
        const workMaterials = (w.material || '').toLowerCase()
        const hasMaterial = selectedMaterials.some((m) => workMaterials.includes(m.toLowerCase()))
        if (!hasMaterial) return false
      }
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(w.status || '')) {
        return false
      }
      const p = parsePrice(w.price)
      if (p !== null && (p < priceRange[0] || p > priceRange[1])) {
        return false
      }
      const q = searchQuery.toLowerCase()
      if (q) {
        const matchesSearch =
          w.title.toLowerCase().includes(q) ||
          (w.description || '').toLowerCase().includes(q) ||
          (w.category || '').toLowerCase().includes(q) ||
          (w.material || '').toLowerCase().includes(q)
        if (!matchesSearch) return false
      }
      return true
    })

    result = [...result]
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
      case 'price-low':
        result.sort((a, b) => (parsePrice(a.price) ?? Infinity) - (parsePrice(b.price) ?? Infinity))
        break
      case 'price-high':
        result.sort((a, b) => (parsePrice(b.price) ?? -1) - (parsePrice(a.price) ?? -1))
        break
      case 'title':
        result.sort((a, b) => a.title.localeCompare(b.title))
        break
      case 'featured':
      default:
        result.sort((a, b) => {
          if (a.featured !== b.featured) return b.featured ? 1 : -1
          return a.display_order - b.display_order
        })
        break
    }

    return result
  }, [works, selectedCategories, selectedMaterials, selectedStatuses, priceRange, searchQuery, sortBy])

  function toggleArrayValue(arr: string[], value: string): string[] {
    return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]
  }

  function clearAllFilters() {
    setSelectedCategories([])
    setSelectedMaterials([])
    setSelectedStatuses([])
    setPriceRange([priceBounds.min, priceBounds.max])
    setSearchQuery('')
  }

  const activeFilterCount =
    selectedCategories.length +
    selectedMaterials.length +
    selectedStatuses.length +
    (priceRange[0] !== priceBounds.min || priceRange[1] !== priceBounds.max ? 1 : 0) +
    (searchQuery ? 1 : 0)

  async function openWorkModal(work: Work) {
    setSelectedWork(work)
    const { data } = await supabase
      .from('work_reviews')
      .select('*')
      .eq('work_id', work.id)
      .order('created_at', { ascending: false })
    if (data) {
      setReviewsForWork(data as WorkReview[])
    }
  }

  async function handleReviewSubmit(workId: string, name: string, rating: number, comment: string) {
    const { error } = await supabase
      .from('work_reviews')
      .insert({ work_id: workId, reviewer_name: name, rating, comment })
    if (!error) {
      if (selectedWork && selectedWork.id === workId) {
        const { data } = await supabase
          .from('work_reviews')
          .select('*')
          .eq('work_id', workId)
          .order('created_at', { ascending: false })
        if (data) {
          setReviewsForWork(data as WorkReview[])
        }
      }
    }
    return error
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-stone-50">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: primary }} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />

      {/* Page Header */}
      <div
        className="pt-32 pb-16 px-4 sm:px-6 lg:px-8"
        style={{ backgroundColor: secondary }}
      >
        <div className="max-w-7xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/60 hover:text-white text-sm mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1
            className="text-4xl sm:text-6xl font-bold text-white mb-4"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Our Collection
          </h1>
          <p className="text-white/70 text-lg max-w-2xl">
            Browse our handcrafted furniture pieces. Use the filters to find exactly what you're looking for.
          </p>
        </div>
      </div>

      {/* Sidebar + Grid Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar — always visible */}
          <aside className="w-full lg:w-64 flex-shrink-0 lg:sticky lg:top-24 lg:self-start space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-stone-100 p-5 space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-stone-800">Filters</h3>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-xs text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    Clear all ({activeFilterCount})
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-2 text-sm"
                  style={{ '--tw-ring-color': primary } as React.CSSProperties}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Category */}
            {categories.length > 0 && (
              <FilterSection title="Category" primary={primary}>
                {categories.map((cat) => (
                  <FilterCheckbox
                    key={cat}
                    label={cat}
                    checked={selectedCategories.includes(cat)}
                    onChange={() => setSelectedCategories(toggleArrayValue(selectedCategories, cat))}
                    primary={primary}
                  />
                ))}
              </FilterSection>
            )}

            {/* Material / Wood Type */}
            {materials.length > 0 && (
              <FilterSection title="Material / Wood Type" primary={primary}>
                {materials.map((mat) => (
                  <FilterCheckbox
                    key={mat}
                    label={mat}
                    checked={selectedMaterials.includes(mat)}
                    onChange={() => setSelectedMaterials(toggleArrayValue(selectedMaterials, mat))}
                    primary={primary}
                  />
                ))}
              </FilterSection>
            )}

            {/* Price Range */}
            {works.some((w) => parsePrice(w.price) !== null) && (
              <FilterSection title="Price Range" primary={primary}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-stone-600">
                    <span>${priceRange[0].toLocaleString()}</span>
                    <span>${priceRange[1].toLocaleString()}</span>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs text-stone-500">Min: ${priceRange[0].toLocaleString()}</label>
                    <input
                      type="range"
                      min={priceBounds.min}
                      max={priceBounds.max}
                      value={priceRange[0]}
                      onChange={(e) => {
                        const val = parseInt(e.target.value)
                        setPriceRange([Math.min(val, priceRange[1]), priceRange[1]])
                      }}
                      className="w-full"
                      style={{ accentColor: primary }}
                    />
                    <label className="block text-xs text-stone-500">Max: ${priceRange[1].toLocaleString()}</label>
                    <input
                      type="range"
                      min={priceBounds.min}
                      max={priceBounds.max}
                      value={priceRange[1]}
                      onChange={(e) => {
                        const val = parseInt(e.target.value)
                        setPriceRange([priceRange[0], Math.max(val, priceRange[0])])
                      }}
                      className="w-full"
                      style={{ accentColor: primary }}
                    />
                  </div>
                </div>
              </FilterSection>
            )}

            {/* Availability */}
            {statuses.length > 0 && (
              <FilterSection title="Availability" primary={primary}>
                {statuses.map((st) => (
                  <FilterCheckbox
                    key={st}
                    label={st.charAt(0).toUpperCase() + st.slice(1)}
                    checked={selectedStatuses.includes(st)}
                    onChange={() => setSelectedStatuses(toggleArrayValue(selectedStatuses, st))}
                    primary={primary}
                  />
                ))}
              </FilterSection>
            )}
          </aside>

          {/* Works Grid */}
          <div className="flex-1 min-w-0">
            {/* Sort bar */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-stone-500">
                {filteredWorks.length} {filteredWorks.length === 1 ? 'piece' : 'pieces'}
              </p>
              <div className="flex items-center gap-2">
                <label className="text-sm text-stone-500 hidden sm:block">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-700 focus:outline-none focus:ring-2 cursor-pointer"
                  style={{ '--tw-ring-color': primary } as React.CSSProperties}
                >
                  <option value="featured">Featured first</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="title">Alphabetical</option>
                </select>
              </div>
            </div>

            {loadingWorks ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
              </div>
            ) : filteredWorks.length === 0 ? (
              <div className="text-center py-20 text-stone-500">
                <p className="text-lg mb-2">No pieces match your filters.</p>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-sm font-medium hover:opacity-80 transition-opacity"
                    style={{ color: primary }}
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredWorks.map((work) => (
                  <div key={work.id} className="animate-fade-in">
                    <WorkCard
                      work={work}
                      liked={likes[work.id] || false}
                      likeCount={likeCounts[work.id] || 0}
                      onLike={() => toggleLike(work.id)}
                      onClick={() => openWorkModal(work)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />

      {selectedWork && (
        <WorkModal
          work={selectedWork}
          liked={likes[selectedWork.id] || false}
          likeCount={likeCounts[selectedWork.id] || 0}
          reviews={reviewsForWork}
          onLike={() => toggleLike(selectedWork.id)}
          onClose={() => setSelectedWork(null)}
          onReviewSubmit={handleReviewSubmit}
        />
      )}
    </div>
  )
}

function FilterSection({
  title,
  primary,
  children,
}: {
  title: string
  primary: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-stone-100 p-5">
      <h4
        className="text-xs font-semibold uppercase tracking-wide mb-3 pb-2 border-b border-stone-100"
        style={{ color: primary }}
      >
        {title}
      </h4>
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">{children}</div>
    </div>
  )
}

function FilterCheckbox({
  label,
  checked,
  onChange,
  primary,
}: {
  label: string
  checked: boolean
  onChange: () => void
  primary: string
}) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <button
        type="button"
        onClick={onChange}
        className="w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all"
        style={{
          borderColor: checked ? primary : '#d6d3d1',
          backgroundColor: checked ? primary : 'transparent',
        }}
      >
        {checked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
      </button>
      <span
        className={`text-sm transition-colors ${checked ? 'text-stone-800 font-medium' : 'text-stone-600 group-hover:text-stone-800'}`}
      >
        {label}
      </span>
    </label>
  )
}
