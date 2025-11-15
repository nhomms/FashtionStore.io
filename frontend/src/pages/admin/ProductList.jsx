import React from 'react';

const ProductList = ({ products, onEdit, onDelete }) => {
    // Enhanced debug logging
    console.log('Products prop type:', typeof products);
    console.log('Is array:', Array.isArray(products));
    console.log('Full products data:', products);

    // Handle all possible data formats
    const getProductsArray = () => {
        if (!products) return [];

        if (Array.isArray(products)) return products;
        if (products.results && Array.isArray(products.results)) return products.results;
        if (products.data && Array.isArray(products.data)) return products.data;
        if (typeof products === 'object' && products.id) return [products];

        return [];
    };

    const productsArray = getProductsArray();

    if (productsArray.length === 0) {
        return (
            <div className="text-center p-10 bg-white rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold text-gray-600">No Products Found</h2>
                <p className="text-gray-500 mt-2">Click "Add New Product" to get started.</p>
            </div>
        );
    }

    const formatPrice = (price) => {
        if (price === null || price === undefined || isNaN(price)) return '$0.00';
        return `$${parseFloat(price).toFixed(2)}`;
    };

    const getStockStatus = (stock) => {
        const stockNum = parseInt(stock) || 0;
        if (stockNum === 0) return { text: 'Out of Stock', class: 'text-red-600 bg-red-100' };
        if (stockNum <= 10) return { text: `Low (${stockNum})`, class: 'text-orange-600 bg-orange-100' };
        return { text: `In Stock (${stockNum})`, class: 'text-green-600 bg-green-100' };
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg overflow-x-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-800">Products Management</h2>
                <div className="text-sm text-gray-500">
                    Total: <span className="font-semibold">{productsArray.length}</span> products
                </div>
            </div>

            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {productsArray.map((product) => {
                        const stockStatus = getStockStatus(product.stock);
                        return (
                            <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    #{product.id}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                    <div className="text-sm text-gray-500">Slug: {product.slug}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                    {formatPrice(product.price)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.class}`}>
                                        {stockStatus.text}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => onEdit(product)}
                                            className="text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 px-3 py-1 rounded-md transition-colors"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (window.confirm(`Delete "${product.name}"?`)) {
                                                    onDelete(product.id);
                                                }
                                            }}
                                            className="text-red-600 hover:text-red-900 hover:bg-red-50 px-3 py-1 rounded-md transition-colors"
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
    );
};

export default ProductList;