import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { adminAPI } from '../../services/api';
import { api } from '../../services/api';

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    collection: '',
    is_active: true,
    is_featured: false,
    is_new: true,
  });

  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);

  const [loading, setLoading] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [primaryImage, setPrimaryImage] = useState(null);
  const [savingImages, setSavingImages] = useState(false);

  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const [savingVariants, setSavingVariants] = useState(false);
  const [newSize, setNewSize] = useState({ size: 'M', stock: 0 });
  const [newColor, setNewColor] = useState({ name: '', hex_code: '#000000' });
  const [variantsError, setVariantsError] = useState('');
  const [confirmModal, setConfirmModal] = useState({ open: false, type: null, id: null, label: '' });

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchProduct();
      fetchVariants();
    }
  }, [id]);

  const fetchCategories = async () => {
    // Use the exact categories we know exist
    setCategories([
      { id: 1, name: "Men's Clothing" },
      { id: 2, name: "Women's Clothing" },
      { id: 3, name: 'Accessories' },
    ]);

    try {
      const res = await api.get('/api/collections/');
      const data = res.data;
      const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
      setCollections(list);
    } catch (e) {
      console.error('Failed to load collections', e);
      setCollections([]);
    }
  };

  const fetchProduct = async () => {
    try {
      // Use storefront product detail, which includes full images array
      const res = await api.get(`/api/products/${id}/`);
      const product = res.data;

      const images = Array.isArray(product.images) ? product.images : [];
      const explicitPrimary = images.find((img) => img.is_primary);
      const primary = explicitPrimary || images[0] || null;

      setFormData({
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        stock: product.stock,
        category: product.category,
        is_active: product.is_active ?? true,
        collection: product.collection ?? '',
        is_featured: !!product.is_featured,
        is_new: !!product.is_new,
        primary_image: primary ? primary.id : '',
      });

      // Existing images from DB (used for Primary Image select and preview grid)
      setExistingImages(images);
      if (primary) {
        setPrimaryImage(primary.id);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  };

  const fetchVariants = async () => {
    if (!isEdit) return;
    try {
      const [sizesRes, colorsRes] = await Promise.all([
        api.get(`/api/sizes/?product=${id}`),
        api.get(`/api/colors/?product=${id}`),
      ]);

      const sizesData = Array.isArray(sizesRes.data?.results) ? sizesRes.data.results : sizesRes.data;
      const colorsData = Array.isArray(colorsRes.data?.results) ? colorsRes.data.results : colorsRes.data;

      setSizes(sizesData ?? []);
      setColors(colorsData ?? []);
    } catch (error) {
      console.error('Error fetching variants:', error);
    }
  };

  const handleNameChange = (name) => {
    const slug = name.toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');

    setFormData(prev => ({
      ...prev,
      name: name,
      slug: slug
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === 'file') {
      if (name === 'images') {
        const fileList = Array.from(files || []);
        setNewImages(fileList);

        // Generate previews
        const previewsPromises = fileList.map(file =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(file);
          })
        );

        Promise.all(previewsPromises).then(imgs => setNewImagePreviews(imgs));
      } else {
        const file = files[0];
        setFormData(prev => ({ ...prev, [name]: file }));
      }
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      if (name === 'primary_image') {
        const imageId = value ? parseInt(value) : null;
        if (imageId) {
          handleSetPrimaryImage(imageId);
        }
        setFormData(prev => ({ ...prev, primary_image: value }));
        return;
      }
      if (name === 'name') {
        handleNameChange(value);
      } else {
        setFormData(prev => ({ ...prev, [name]: value }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        price: parseFloat(formData.price ?? 0),
        stock: parseInt(formData.stock ?? 0),
        category: parseInt(formData.category ?? 0),
        collection: formData.collection ? parseInt(formData.collection) : null,
        slug: formData.slug ?? formData.name.toLowerCase().replace(/\s+/g, '-'),
        images: newImages,
      };

      console.log('Submitting product data:', submitData);

      if (isEdit) {
        await adminAPI.products.update(id, submitData);
      } else {
        await adminAPI.products.create(submitData);
      }
      navigate('/admin/products');
    } catch (error) {
      console.error('Error saving product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSize = async () => {
    if (!isEdit) return;
    try {
      setSavingVariants(true);
      setVariantsError('');
      const payload = {
        product: parseInt(id),
        size: newSize.size,
        stock: parseInt(newSize.stock) || 0,
      };
      const res = await api.post('/api/sizes/', payload);
      setSizes(prev => [...prev, res.data]);
      setNewSize({ size: 'M', stock: 0 });
    } catch (error) {
      console.error('Error adding size:', error);
      setVariantsError('Failed to add size. Please check the values and try again.');
    } finally {
      setSavingVariants(false);
    }
  };

  const handleDeleteSize = async (sizeId) => {
    try {
      setSavingVariants(true);
      setVariantsError('');
      await api.delete(`/api/sizes/${sizeId}/`);
      setSizes(prev => prev.filter(s => s.id !== sizeId));
    } catch (error) {
      console.error('Error deleting size:', error);
      setVariantsError('Failed to delete size. Please try again.');
    } finally {
      setSavingVariants(false);
    }
  };

  const handleAddColor = async () => {
    if (!isEdit) return;
    try {
      setSavingVariants(true);
      setVariantsError('');
      const payload = {
        product: parseInt(id),
        name: newColor.name,
        hex_code: newColor.hex_code || '#000000',
      };
      const res = await api.post('/api/colors/', payload);
      setColors(prev => [...prev, res.data]);
      setNewColor({ name: '', hex_code: '#000000' });
    } catch (error) {
      console.error('Error adding color:', error);
      setVariantsError('Failed to add color. Please check the values and try again.');
    } finally {
      setSavingVariants(false);
    }
  };

  const handleDeleteColor = async (colorId) => {
    try {
      setSavingVariants(true);
      setVariantsError('');
      await api.delete(`/api/colors/${colorId}/`);
      setColors(prev => prev.filter(c => c.id !== colorId));
    } catch (error) {
      console.error('Error deleting color:', error);
      setVariantsError('Failed to delete color. Please try again.');
    } finally {
      setSavingVariants(false);
    }
  };

  const handleSetPrimaryImage = async (imageId) => {
    try {
      await api.patch(`/api/product-images/${imageId}/`, { is_primary: true });
      setExistingImages(prev => prev.map(img => ({ ...img, is_primary: img.id === imageId })));
      setPrimaryImage(imageId);
      setFormData(prev => ({ ...prev, primary_image: imageId }));
    } catch (error) {
      console.error('Failed to set primary image', error);
    }
  };

  const handleSaveImages = async () => {
    if (!isEdit || newImages.length === 0) return;
    setSavingImages(true);
    try {
      const submitData = {
        ...formData,
        price: parseFloat(formData.price ?? 0),
        stock: parseInt(formData.stock ?? 0),
        category: parseInt(formData.category ?? 0),
        collection: formData.collection ? parseInt(formData.collection) : null,
        slug: formData.slug ?? formData.name.toLowerCase().replace(/\s+/g, '-'),
        images: newImages,
      };

      await adminAPI.products.update(id, submitData);
      await fetchProduct();
      setNewImages([]);
      setNewImagePreviews([]);
    } catch (error) {
      console.error('Error saving images:', error);
    } finally {
      setSavingImages(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      await api.delete(`/api/product-images/${imageId}/`);
      setExistingImages(prev => prev.filter(img => img.id !== imageId));
      setFormData(prev => ({
        ...prev,
        primary_image: prev.primary_image === imageId ? '' : prev.primary_image,
      }));
      if (primaryImage === imageId) {
        setPrimaryImage(null);
      }
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  };

  const openConfirm = (type, id, label) => {
    setConfirmModal({ open: true, type, id, label });
  };

  const closeConfirm = () => {
    setConfirmModal({ open: false, type: null, id: null, label: '' });
  };

  const handleConfirmDelete = async () => {
    if (!confirmModal.open || !confirmModal.id || !confirmModal.type) return;
    if (confirmModal.type === 'size') {
      await handleDeleteSize(confirmModal.id);
    } else if (confirmModal.type === 'color') {
      await handleDeleteColor(confirmModal.id);
    } else if (confirmModal.type === 'image') {
      await handleDeleteImage(confirmModal.id);
    }
    closeConfirm();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Product</h2>
            <p className="text-xs text-gray-500">Dashboard / Products / {isEdit ? 'Edit Product' : 'Add Product'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left: Product Information & Variants */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow p-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Product Information</h3>

              <div className="space-y-6">
                {/* Product Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name ?? ''}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Slug Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug ?? ''}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="auto-generated-from-name"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description ?? ''}
                    onChange={handleChange}
                    required
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Price and Stock */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price ($) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price ?? ''}
                      onChange={handleChange}
                      required
                      step="0.01"
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock ?? ''}
                      onChange={handleChange}
                      required
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category ?? ''}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Collection (optional) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Collection (optional)
                  </label>
                  <select
                    name="collection"
                    value={formData.collection ?? ''}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">No collection</option>
                    {collections.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Active Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <label className="inline-flex items-center text-sm text-gray-700">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleChange}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                    />
                    <span className="ml-2">Active (visible in store)</span>
                  </label>
                  <label className="inline-flex items-center text-sm text-gray-700">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleChange}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                    />
                    <span className="ml-2">Is featured</span>
                  </label>
                  <label className="inline-flex items-center text-sm text-gray-700">
                    <input
                      type="checkbox"
                      name="is_new"
                      checked={formData.is_new}
                      onChange={handleChange}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                    />
                    <span className="ml-2">Is new</span>
                  </label>
                </div>

                {/* Primary Image (edit only; lists saved images from DB) */}
                {isEdit && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Primary Image
                    </label>
                    <select
                      name="primary_image"
                      value={formData.primary_image ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a primary image</option>
                      {existingImages.map((img) => (
                        <option key={img.id} value={img.id}>
                          {img.image_url}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {isEdit && (
              <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-sm font-semibold mb-4 text-gray-800">Variants (Sizes &amp; Colors)</h3>
                {variantsError && (
                  <div className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                    {variantsError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Sizes */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-800">Sizes</h4>
                    </div>
                    <div className="flex gap-2 mb-3">
                      <select
                        value={newSize.size ?? 'M'}
                        onChange={e => setNewSize(prev => ({ ...prev, size: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      >
                        {['XS', 'S', 'M', 'L', 'XL', '2XL'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="0"
                        value={newSize.stock ?? ''}
                        onChange={e => setNewSize(prev => ({ ...prev, stock: e.target.value }))}
                        className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Stock"
                      />
                      <button
                        type="button"
                        onClick={handleAddSize}
                        disabled={savingVariants}
                        className="px-3 py-2 bg-black text-white rounded-lg text-xs font-medium"
                      >
                        Add
                      </button>
                    </div>

                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium text-gray-500">Size</th>
                            <th className="px-3 py-2 text-left font-medium text-gray-500">Stock</th>
                            <th className="px-3 py-2 text-right font-medium text-gray-500">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sizes.map((s) => (
                            <tr key={s.id} className="border-t border-gray-100">
                              <td className="px-3 py-2">{s.size}</td>
                              <td className="px-3 py-2">{s.stock}</td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => openConfirm('size', s.id, `size ${s.size}`)}
                                  className="text-xs text-red-600 hover:underline"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                          {sizes.length === 0 && (
                            <tr>
                              <td className="px-3 py-2 text-gray-400" colSpan={3}>No sizes added yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Colors */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-800">Colors</h4>
                    </div>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={newColor.name ?? ''}
                        onChange={e => setNewColor(prev => ({ ...prev, name: e.target.value }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Color name"
                      />
                      <input
                        type="text"
                        value={newColor.hex_code ?? '#000000'}
                        onChange={e => setNewColor(prev => ({ ...prev, hex_code: e.target.value }))}
                        className="w-28 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="#000000"
                      />
                      <button
                        type="button"
                        onClick={handleAddColor}
                        disabled={savingVariants}
                        className="px-3 py-2 bg-black text-white rounded-lg text-xs font-medium"
                      >
                        Add
                      </button>
                    </div>

                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium text-gray-500">Name</th>
                            <th className="px-3 py-2 text-left font-medium text-gray-500">Color</th>
                            <th className="px-3 py-2 text-right font-medium text-gray-500">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {colors.map((c) => (
                            <tr key={c.id} className="border-t border-gray-100">
                              <td className="px-3 py-2">{c.name}</td>
                              <td className="px-3 py-2">
                                <span className="inline-flex items-center gap-2">
                                  <span
                                    className="w-4 h-4 rounded border"
                                    style={{ backgroundColor: c.hex_code || '#000000' }}
                                  />
                                  <span>{c.hex_code}</span>
                                </span>
                              </td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => openConfirm('color', c.id, `color ${c.name}`)}
                                  className="text-xs text-red-600 hover:underline"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                          {colors.length === 0 && (
                            <tr>
                              <td className="px-3 py-2 text-gray-400" colSpan={3}>No colors added yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Image Product & Save */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow p-6 flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-1">Image Product</h3>
                <p className="text-xs text-gray-500">
                  Format photos PNG or JPG, up to 4MB. You can upload multiple product images.
                </p>
              </div>

              <div className="space-y-3">
                <input
                  type="file"
                  name="images"
                  multiple
                  onChange={handleChange}
                  accept="image/*"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />

                {/* Preview grid: existing images first, then new uploads */}
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {[...existingImages, ...newImagePreviews.map((src, idx) => ({ id: `new-${idx}`, image_url: src }))]
                    .slice(0, 4)
                    .map((img, index) => (
                      <div
                        key={img.id ?? index}
                        className="border-2 border-dashed border-blue-200 rounded-lg flex flex-col items-center justify-center py-4 bg-blue-50/40"
                      >
                        {img.image_url || img.image ? (
                          <img
                            src={img.image_url || img.image}
                            alt={`Photo ${index + 1}`}
                            className="w-20 h-20 object-cover rounded mb-2 border border-blue-100"
                          />
                        ) : (
                          <span className="text-blue-400 text-2xl mb-1">🖼️</span>
                        )}
                        <span className="text-xs font-medium text-gray-600 mb-1">Photo {index + 1}</span>
                        {img.id && typeof img.id === 'number' && (
                          <div className="flex flex-col items-center gap-1">
                            {img.is_primary ? (
                              <span className="text-[10px] font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
                                Primary
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryImage(img.id)}
                                className="text-[10px] font-medium text-blue-600 border border-blue-100 rounded-full px-2 py-0.5 hover:bg-blue-50"
                              >
                                Set primary
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openConfirm('image', img.id, `this photo`)}
                              className="text-[10px] text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                {isEdit && (
                  <button
                    type="button"
                    disabled={savingImages || newImages.length === 0}
                    onClick={handleSaveImages}
                    className="w-full px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-black disabled:bg-gray-400"
                  >
                    {savingImages ? 'Saving Images...' : 'Save Images'}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? 'Saving...' : isEdit ? 'Save Product' : 'Create Product'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin/products')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {confirmModal.open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold mb-2">
              {confirmModal.type === 'size' ? 'Delete Size' : 'Delete Color'}
            </h3>
            <p className="text-sm text-gray-700 mb-4">
              Are you sure you want to delete <span className="font-semibold">{confirmModal.label}</span>?
            </p>
            <div className="flex items-start gap-3 mb-5 bg-orange-50 border border-orange-200 rounded p-3">
              <span className="text-orange-500 text-lg font-bold">!</span>
              <div>
                <p className="text-sm font-semibold text-orange-700">Warning</p>
                <p className="text-xs text-orange-700">
                  By deleting this variant, it will be removed from the product and cannot be recovered.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 text-sm">
              <button
                type="button"
                onClick={closeConfirm}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                No, Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-900"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default ProductForm;