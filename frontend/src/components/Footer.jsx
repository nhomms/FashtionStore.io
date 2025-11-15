import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-black text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold mb-4">PRODUCT</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/products" className="hover:text-white">T-Shirts</Link></li>
              <li><Link to="/products" className="hover:text-white">Jeans</Link></li>
              <li><Link to="/products" className="hover:text-white">Jackets</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">COMPANY</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/about" className="hover:text-white">About</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">LANGUAGE</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><button className="hover:text-white">ENG</button></li>
              <li><button className="hover:text-white">KHM</button></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-4">XIV QR</h3>
            <p className="text-sm text-gray-400">John Philip Sousa Number</p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; 2024 Fashion Store. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}