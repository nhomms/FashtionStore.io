import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Filter({ onFilterChange }) {
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [selectedSizes, setSelectedSizes] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')

  // Collapsible sections state
  const [categoryOpen, setCategoryOpen] = useState(true)
  const [sizeOpen, setSizeOpen] = useState(true)
  const [priceOpen, setPriceOpen] = useState(true)

  const sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL']
  const categories = ["Men's Clothing", "Women's Clothing", 'Accessories']

  const handleSizeToggle = (size) => {
    const newSizes = selectedSizes.includes(size)
      ? selectedSizes.filter(s => s !== size)
      : [...selectedSizes, size]
    setSelectedSizes(newSizes)
    onFilterChange({ sizes: newSizes })
  }

  const handlePriceChange = () => {
    onFilterChange({
      minPrice: priceRange.min,
      maxPrice: priceRange.max
    })
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
    onFilterChange({ category })
  }

  const handleClearFilters = () => {
    setSelectedCategory('')
    setSelectedSizes([])
    setPriceRange({ min: '', max: '' })
    onFilterChange({
      category: '',
      sizes: [],
      minPrice: '',
      maxPrice: ''
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          className="w-full font-semibold mb-2 flex items-center justify-between"
          onClick={() => setCategoryOpen(o => !o)}
        >
          <span>Category</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${categoryOpen ? 'rotate-180' : ''}`} />
        </button>
        {categoryOpen && (
          <div className="space-y-2">
            {categories.map(category => (
              <label key={category} className="flex items-center">
                <input
                  type="radio"
                  name="category"
                  value={category}
                  checked={selectedCategory === category}
                  onChange={() => handleCategoryChange(category)}
                  className="mr-2"
                />
                <span className="text-sm">{category}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="border-t pt-6">
        <button
          type="button"
          className="w-full font-semibold mb-4 flex items-center justify-between"
          onClick={() => setSizeOpen(o => !o)}
        >
          <span>Size</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${sizeOpen ? 'rotate-180' : ''}`} />
        </button>
        {sizeOpen && (
          <div className="grid grid-cols-3 gap-2">
            {sizes.map(size => (
              <button
                key={size}
                type="button"
                onClick={() => handleSizeToggle(size)}
                className={`py-2 border rounded ${
                  selectedSizes.includes(size)
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-gray-300 hover:border-black'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="border-t pt-6">
        <button
          type="button"
          className="w-full font-semibold mb-4 flex items-center justify-between"
          onClick={() => setPriceOpen(o => !o)}
        >
          <span>Price Range</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${priceOpen ? 'rotate-180' : ''}`} />
        </button>
        {priceOpen && (
          <div className="space-y-2">
            <input
              type="number"
              placeholder="Min"
              value={priceRange.min}
              onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
              className="w-full px-3 py-2 border rounded"
            />
            <input
              type="number"
              placeholder="Max"
              value={priceRange.max}
              onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
              className="w-full px-3 py-2 border rounded"
            />
            <button
              type="button"
              onClick={handlePriceChange}
              className="w-full btn-primary"
            >
              Apply
            </button>
          </div>
        )}
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={handleClearFilters}
          className="w-full text-sm border border-gray-300 rounded py-2 hover:bg-gray-50"
        >
          Clear filters
        </button>
      </div>
    </div>
  )
}