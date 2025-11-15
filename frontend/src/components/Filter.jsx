import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Filter({ onFilterChange }) {
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [selectedSizes, setSelectedSizes] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')

  const sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL']
  const categories = ['T-Shirts', 'Jeans', 'Jackets', 'Shirts']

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

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-4 flex items-center justify-between">
          Category
          <ChevronDown className="w-4 h-4" />
        </h3>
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
      </div>

      <div className="border-t pt-6">
        <h3 className="font-semibold mb-4 flex items-center justify-between">
          Size
          <ChevronDown className="w-4 h-4" />
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {sizes.map(size => (
            <button
              key={size}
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
      </div>

      <div className="border-t pt-6">
        <h3 className="font-semibold mb-4 flex items-center justify-between">
          Price Range
          <ChevronDown className="w-4 h-4" />
        </h3>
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
            onClick={handlePriceChange}
            className="w-full btn-primary"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}