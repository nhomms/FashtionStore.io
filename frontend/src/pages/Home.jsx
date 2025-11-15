import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[600px] bg-center bg-[url('/images/hero-bg-02.png')] flex items-center justify-center"
            style={{
                backgroundSize: '1250px auto',
            }}
      >
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-4">FASHION STORE</h1>
          <p className="text-xl text-black-600 mb-8">Discover Your Style</p>
          <Link to="/products" className="btn-primary">
            Shop Now
          </Link>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold mb-12 text-center">Shop by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {['T-Shirts', 'Jeans', 'Jackets'].map(category => (
            <Link
              key={category}
              to={`/products?category=${category.toLowerCase()}`}
              className="group"
            >
              <div className="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
                <div className="w-full h-full flex items-center justify-center group-hover:scale-105 transition-transform">
                  <span className="text-2xl font-bold">{category}</span>
                </div>
              </div>
              <h3 className="text-lg font-medium text-center group-hover:underline">
                {category}
              </h3>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}