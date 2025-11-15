import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../services/api'; // Use existing 'api' instance

// Real adminAPI using your actual API
const adminAPI = {
    products: {
        getAll: async () => {
            try {
                const response = await api.get('/api/admin/products/');
                console.log('📦 API Response:', response.data);
                return response.data;
            } catch (error) {
                console.error('❌ API Error:', error);
                throw error;
            }
        },
        delete: async (id) => {
            const response = await api.delete(`/api/admin/products/${id}/`);
            return response.data;
        },
        bulkDelete: async (ids) => {
            const response = await api.post('/api/admin/products/bulk_delete/', { ids });
            return response.data;
        },
        toggleActive: async (id) => {
            const response = await api.post(`/api/admin/products/${id}/toggle_active/`);
            return response.data;
        }
    }
};

// Custom Modal Component for confirmation
const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm transform transition-all duration-300">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{title}</h3>
                <p className="text-gray-600 mb-6">{message}</p>
                <div className="flex justify-end space-x-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
                    >
                        Confirm Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [deletionType, setDeletionType] = useState(null);
    const [productIdToDelete, setProductIdToDelete] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        console.log('🔄 Starting to fetch products...');
        try {
            setLoading(true);
            const data = await adminAPI.products.getAll();
            console.log('✅ Products data received:', data);

            // Handle different response formats
            let productsArray = [];
            if (Array.isArray(data)) {
                productsArray = data;
            } else if (data?.results && Array.isArray(data.results)) {
                productsArray = data.results;
            } else if (data?.data && Array.isArray(data.data)) {
                productsArray = data.data;
            } else {
                console.log('❌ Unexpected data format:', data);
                productsArray = [];
            }

            console.log('🎯 Final products array:', productsArray);
            setProducts(productsArray);
            setSelectedProducts([]);
        } catch (error) {
            console.error('❌ Error fetching products:', error);
            setProducts([]);
        } finally {
            setLoading(false);
            console.log('🏁 Fetch completed');
        }
    };

    // --- Modal Handlers ---
    const openSingleDeleteModal = (id) => {
        setProductIdToDelete(id);
        setDeletionType('single');
        setShowModal(true);
    };

    const openBulkDeleteModal = () => {
        if (selectedProducts.length === 0) {
            alert('Please select products to delete');
            return;
        }
        setDeletionType('bulk');
        setShowModal(true);
    };

    const handleConfirmDelete = async () => {
        setShowModal(false);
        setLoading(true);

        try {
            if (deletionType === 'single' && productIdToDelete) {
                await adminAPI.products.delete(productIdToDelete);
            } else if (deletionType === 'bulk' && selectedProducts.length > 0) {
                await adminAPI.products.bulkDelete(selectedProducts);
            }
            await fetchProducts(); // Refresh the list
        } catch (error) {
            console.error(`Error deleting ${deletionType} product(s):`, error);
            alert('Failed to delete product(s)');
        } finally {
            setDeletionType(null);
            setProductIdToDelete(null);
        }
    };

    const handleCancelDelete = () => {
        setShowModal(false);
        setDeletionType(null);
        setProductIdToDelete(null);
    };

    // --- Selection Handlers ---
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedProducts(filteredProducts.map(p => p.id));
        } else {
            setSelectedProducts([]);
        }
    };

    const handleSelectProduct = (id) => {
        setSelectedProducts(prev =>
            prev.includes(id)
                ? prev.filter(pId => pId !== id)
                : [...prev, id]
        );
    };

    // --- Data Processing ---
    const filteredProducts = products.filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Safe value getters
    const getProductImage = (product) => {
        // Handle different image field names
        return product.primary_image || product.image || product.images?.[0]?.image || 'https://placehold.co/50x50/cccccc/333333?text=N/A';
    };

    const getStockStatus = (stock) => {
        const stockNum = parseInt(stock) || 0;
        if (stockNum === 0) return { text: 'Out of Stock', class: 'bg-red-100 text-red-800' };
        if (stockNum < 10) return { text: `Low (${stockNum})`, class: 'bg-yellow-100 text-yellow-800' };
        return { text: `In Stock (${stockNum})`, class: 'bg-green-100 text-green-800' };
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="text-gray-600">Loading products...</p>
                    <p className="text-sm text-gray-400">Checking API connection</p>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Products</h2>
                        <p className="text-gray-600">Manage your product inventory</p>
                    </div>
                    <Link
                        to="/admin/products/new"
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-150"
                    >
                        + Add New Product
                    </Link>
                </div>

                {/* Search and Actions */}
                <div className="bg-white rounded-xl shadow p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />

                        {selectedProducts.length > 0 && (
                            <button
                                onClick={openBulkDeleteModal}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-150"
                            >
                                Delete Selected ({selectedProducts.length})
                            </button>
                        )}
                    </div>
                </div>

                {/* Products Table */}
                <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-200">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left w-10">
                                        <input
                                            type="checkbox"
                                            checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                                            onChange={handleSelectAll}
                                            className="rounded text-blue-600"
                                        />
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Product
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Category
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Price
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Stock
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredProducts.map((product) => {
                                    const stockStatus = getStockStatus(product.stock);
                                    return (
                                        <tr key={product.id} className="hover:bg-blue-50/50 transition duration-100">
                                            <td className="px-6 py-4">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedProducts.includes(product.id)}
                                                    onChange={() => handleSelectProduct(product.id)}
                                                    className="rounded text-blue-600"
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <img
                                                        src={getProductImage(product)}
                                                        alt={product.name}
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = 'https://placehold.co/50x50/cccccc/333333?text=N/A';
                                                        }}
                                                        className="w-12 h-12 object-cover rounded-md mr-3"
                                                    />
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {product.name || 'Unnamed Product'}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            ID: {product.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900">
                                                {product.category?.name || product.category_name || 'Uncategorized'}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">
                                                ${product.price ? parseFloat(product.price).toFixed(2) : '0.00'}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${stockStatus.class}`}>
                                                    {stockStatus.text}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <div className="flex gap-3">
                                                    <Link
                                                        to={`/admin/products/${product.id}/edit`}
                                                        className="text-blue-600 hover:text-blue-800 font-medium transition"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <button
                                                        onClick={() => openSingleDeleteModal(product.id)}
                                                        className="text-red-600 hover:text-red-800 font-medium transition"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {filteredProducts.length === 0 && (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">
                                {products.length === 0
                                    ? "No products found. "
                                    : "No products match your search. "}
                                <Link to="/admin/products/new" className="text-blue-600 font-semibold hover:underline">
                                    Add one?
                                </Link>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={showModal}
                title={deletionType === 'bulk' ? 'Confirm Bulk Deletion' : 'Confirm Product Deletion'}
                message={
                    deletionType === 'bulk'
                        ? `Are you sure you want to delete ${selectedProducts.length} selected products?`
                        : `Are you sure you want to delete this product?`
                }
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </AdminLayout>
    );
};

export default Products;