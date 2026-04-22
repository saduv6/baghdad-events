import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, LogOut, Users, Image, Settings, Search, Trash2, ArrowUp,
  Download, Upload, X, Check, ChevronLeft, Phone, MessageCircle,
  Save, Loader2, Laptop, Plus, Pencil, ExternalLink, Play, Instagram, Facebook
} from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useToast } from '@/components/Toast';

type Tab = 'reservations' | 'laptops' | 'images' | 'settings';

// ========== LOGIN ==========
function AdminLogin({ onLogin }: { onLogin: (token: string) => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const verifyAdmin = trpc.verifyAdmin.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await verifyAdmin.mutateAsync({ password });
      if (result.success) onLogin(result.token);
    } catch (err: any) {
      setError(err.message || 'Invalid password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Shield className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Admin Login</h1>
          <p className="text-gray-400">Enter your password to access the dashboard</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-gray-900/80 rounded-2xl p-8 border border-green-500/20 space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>
          )}
          <div>
            <label className="block text-green-400 text-sm font-medium mb-2">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full px-4 py-3 rounded-lg bg-black border border-green-500/30 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-green-500 text-black font-bold rounded-lg hover:bg-green-400 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Shield className="w-5 h-5" /> Login</>}
          </button>
        </form>
      </div>
    </div>
  );
}

// ========== RESERVATIONS TAB ==========
function ReservationsTab() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const { data: reservations, isLoading } = trpc.getReservations.useQuery({ search, type: typeFilter });
  const { data: stats } = trpc.getStats.useQuery();
  const utils = trpc.useUtils();
  const { success, error } = useToast();

  const deleteMutation = trpc.deleteReservation.useMutation({
    onSuccess: () => { success('Reservation removed'); utils.getReservations.invalidate(); utils.getStats.invalidate(); },
    onError: (err) => error(err.message),
  });

  const promoteMutation = trpc.promoteReservation.useMutation({
    onSuccess: () => { success('Promoted to main list'); utils.getReservations.invalidate(); utils.getStats.invalidate(); },
    onError: (err) => error(err.message),
  });

  const exportCSV = () => {
    if (!reservations || reservations.length === 0) return;
    const headers = ['ID', 'Name', 'Phone', 'Type', 'Queue Number', 'Date'];
    const rows = reservations.map((r) => [r.id, r.name, r.phone, r.type, r.queueNumber, new Date(r.createdAt).toLocaleString()]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservations-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    success('CSV exported');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-900/80 rounded-xl p-4 border border-green-500/20">
          <p className="text-gray-400 text-sm">Main List</p>
          <p className="text-2xl font-bold text-green-400">{stats?.mainCount || 0} <span className="text-gray-500 text-sm">/ {stats?.maxMain || 150}</span></p>
        </div>
        <div className="bg-gray-900/80 rounded-xl p-4 border border-green-500/20">
          <p className="text-gray-400 text-sm">Spare List</p>
          <p className="text-2xl font-bold text-yellow-400">{stats?.spareCount || 0} <span className="text-gray-500 text-sm">/ {stats?.maxSpare || 20}</span></p>
        </div>
        <div className="bg-gray-900/80 rounded-xl p-4 border border-green-500/20">
          <p className="text-gray-400 text-sm">Total</p>
          <p className="text-2xl font-bold text-white">{(stats?.mainCount || 0) + (stats?.spareCount || 0)}</p>
        </div>
        <div className="bg-gray-900/80 rounded-xl p-4 border border-green-500/20">
          <p className="text-gray-400 text-sm">Available</p>
          <p className="text-2xl font-bold text-green-400">{Math.max(0, (stats?.maxMain || 150) - (stats?.mainCount || 0))}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or phone..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-900 border border-green-500/20 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 text-sm" />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2 rounded-lg bg-gray-900 border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500">
          <option value="">All Types</option>
          <option value="main">Main List</option>
          <option value="spare">Spare List</option>
        </select>
        <button onClick={exportCSV}
          className="px-4 py-2 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500/20 transition-all flex items-center gap-2 text-sm font-medium">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-gray-900/80 rounded-xl border border-green-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-green-500/20">
                {['ID', 'Name', 'Phone', 'Type', 'Queue', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-green-400 text-sm font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-green-400" /></td></tr>
              ) : reservations?.length ? (
                reservations.map((r) => (
                  <tr key={r.id} className="border-b border-green-500/10 hover:bg-green-500/5 transition-colors">
                    <td className="px-4 py-3 text-gray-400 text-sm">{r.id}</td>
                    <td className="px-4 py-3 text-white text-sm font-medium">{r.name}</td>
                    <td className="px-4 py-3 text-gray-300 text-sm">{r.phone}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${r.type === 'main' ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'}`}>{r.type}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">{r.queueNumber}</td>
                    <td className="px-4 py-3 text-gray-400 text-sm">{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {r.type === 'spare' && (
                          <button onClick={() => promoteMutation.mutate({ id: r.id })} disabled={promoteMutation.isPending}
                            className="p-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all disabled:opacity-50" title="Promote to main">
                            <ArrowUp className="w-4 h-4" />
                          </button>
                        )}
                        <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate({ id: r.id }); }} disabled={deleteMutation.isPending}
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No reservations found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ========== LAPTOPS TAB ==========
function LaptopsTab() {
  const { data: laptops, isLoading } = trpc.getAllLaptops.useQuery();
  const { data: allImages } = trpc.getImages.useQuery();
  const utils = trpc.useUtils();
  const { success, error } = useToast();
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [form, setForm] = useState({
    name: '', image: '', price: '', cpu: '', ram: '', storage: '', gpu: '', screen: '', description: ''
  });

  const createMutation = trpc.createLaptop.useMutation({
    onSuccess: () => { success('Laptop created'); utils.getAllLaptops.invalidate(); utils.getLaptops.invalidate(); setShowForm(false); resetForm(); },
    onError: (err) => error(err.message),
  });

  const updateMutation = trpc.updateLaptop.useMutation({
    onSuccess: () => { success('Laptop updated'); utils.getAllLaptops.invalidate(); utils.getLaptops.invalidate(); setEditing(null); },
    onError: (err) => error(err.message),
  });

  const deleteMutation = trpc.deleteLaptop.useMutation({
    onSuccess: () => { success('Laptop deleted'); utils.getAllLaptops.invalidate(); utils.getLaptops.invalidate(); },
    onError: (err) => error(err.message),
  });

  const resetForm = () => setForm({ name: '', image: '', price: '', cpu: '', ram: '', storage: '', gpu: '', screen: '', description: '' });

  const startEdit = (laptop: any) => {
    setEditing(laptop.id);
    setForm({ name: laptop.name, image: laptop.image, price: laptop.price, cpu: laptop.cpu, ram: laptop.ram, storage: laptop.storage, gpu: laptop.gpu, screen: laptop.screen, description: laptop.description || '' });
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing, ...form });
    else createMutation.mutate(form);
  };

  const selectImage = (path: string) => {
    setForm(p => ({ ...p, image: path }));
    setShowImagePicker(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-white font-semibold">Manage Laptops</h3>
        <button onClick={() => { setShowForm(!showForm); setEditing(null); resetForm(); }}
          className="px-4 py-2 bg-green-500 text-black font-medium rounded-lg hover:bg-green-400 transition-all flex items-center gap-2 text-sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add Laptop'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-900/80 rounded-xl p-6 border border-green-500/20 space-y-4">
          {/* Image Selection */}
          <div>
            <label className="block text-green-400 text-xs font-medium mb-2">Laptop Photo</label>
            <div className="flex gap-3 items-start">
              {form.image && (
                <div className="w-24 h-20 rounded-lg bg-gray-950 overflow-hidden shrink-0 border border-gray-700">
                  <img src={form.image} alt="Preview" className="w-full h-full object-contain p-1" />
                </div>
              )}
              <div className="flex-1">
                <button type="button" onClick={() => setShowImagePicker(!showImagePicker)}
                  className="w-full px-4 py-2.5 rounded-lg bg-black border border-green-500/20 text-gray-300 text-sm hover:border-green-500/50 transition-all flex items-center justify-center gap-2">
                  <Image className="w-4 h-4" />
                  {form.image ? 'Change Photo' : 'Select from Uploaded Images'}
                </button>
                {form.image && <p className="text-xs text-gray-500 mt-1 truncate">{form.image}</p>}
              </div>
            </div>

            {/* Image Picker Grid */}
            {showImagePicker && allImages && allImages.length > 0 && (
              <div className="mt-3 p-3 rounded-lg bg-black border border-gray-800">
                <p className="text-gray-400 text-xs mb-2">Click an image to select it:</p>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto">
                  {allImages.map((img) => (
                    <button key={img.id} type="button" onClick={() => selectImage(img.path)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all hover:border-green-400 ${form.image === img.path ? 'border-green-500 ring-2 ring-green-500/30' : 'border-gray-700'}`}>
                      <img src={img.path} alt="" className="w-full h-full object-contain p-1" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {showImagePicker && (!allImages || allImages.length === 0) && (
              <p className="text-xs text-yellow-400 mt-2">No uploaded images. Go to Images tab to upload photos first.</p>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-green-400 text-xs font-medium mb-1">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} required
                className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500" />
            </div>
            <div>
              <label className="block text-green-400 text-xs font-medium mb-1">Price *</label>
              <input type="text" value={form.price} onChange={(e) => setForm(p => ({ ...p, price: e.target.value }))} required placeholder="e.g. 2000 EGP"
                className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500" />
            </div>
            <div>
              <label className="block text-green-400 text-xs font-medium mb-1">CPU *</label>
              <input type="text" value={form.cpu} onChange={(e) => setForm(p => ({ ...p, cpu: e.target.value }))} required
                className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500" />
            </div>
            <div>
              <label className="block text-green-400 text-xs font-medium mb-1">RAM *</label>
              <input type="text" value={form.ram} onChange={(e) => setForm(p => ({ ...p, ram: e.target.value }))} required
                className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500" />
            </div>
            <div>
              <label className="block text-green-400 text-xs font-medium mb-1">Storage *</label>
              <input type="text" value={form.storage} onChange={(e) => setForm(p => ({ ...p, storage: e.target.value }))} required
                className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500" />
            </div>
            <div>
              <label className="block text-green-400 text-xs font-medium mb-1">GPU *</label>
              <input type="text" value={form.gpu} onChange={(e) => setForm(p => ({ ...p, gpu: e.target.value }))} required
                className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-green-400 text-xs font-medium mb-1">Screen *</label>
              <input type="text" value={form.screen} onChange={(e) => setForm(p => ({ ...p, screen: e.target.value }))} required
                className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500" />
            </div>
          </div>
          <div>
            <label className="block text-green-400 text-xs font-medium mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} rows={2}
              className="w-full px-3 py-2 rounded-lg bg-black border border-green-500/20 text-white text-sm focus:outline-none focus:border-green-500 resize-none" />
          </div>
          <button type="submit" disabled={createMutation.isPending || updateMutation.isPending}
            className="px-6 py-2.5 bg-green-500 text-black font-bold rounded-lg hover:bg-green-400 transition-all disabled:opacity-50 flex items-center gap-2 text-sm">
            {updateMutation.isPending || createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {editing ? 'Update Laptop' : 'Create Laptop'}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-12"><Loader2 className="w-8 h-8 animate-spin mx-auto text-green-400" /></div>
      ) : laptops?.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {laptops.map((laptop) => (
            <div key={laptop.id} className="bg-gray-900/80 rounded-xl border border-green-500/20 overflow-hidden">
              <div className="aspect-video bg-gray-950 flex items-center justify-center p-4">
                <img src={laptop.image} alt={laptop.name} className="max-w-full max-h-full object-contain"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/uploads/logo-bd.png'; }} />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-white font-semibold text-sm">{laptop.name}</h4>
                    <p className="text-green-400 font-bold text-sm">{laptop.price}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${laptop.isActive ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}>
                    {laptop.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mb-3 line-clamp-2">{laptop.cpu} | {laptop.ram} | {laptop.storage}</p>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(laptop)}
                    className="flex-1 py-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all text-xs font-medium flex items-center justify-center gap-1">
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate({ id: laptop.id }); }}
                    className="flex-1 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-xs font-medium flex items-center justify-center gap-1">
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">No laptops yet</div>
      )}
    </div>
  );
}

// ========== IMAGES TAB ==========
function ImagesTab() {
  const { data: images, isLoading } = trpc.getImages.useQuery();
  const utils = trpc.useUtils();
  const { success, error } = useToast();
  const [uploading, setUploading] = useState(false);
  const [previewFiles, setPreviewFiles] = useState<File[]>([]);

  const deleteMutation = trpc.deleteImage.useMutation({
    onSuccess: () => { success('Image deleted'); utils.getImages.invalidate(); utils.getActiveImages.invalidate(); utils.getLaptops.invalidate(); },
    onError: (err) => error(err.message),
  });

  const toggleMutation = trpc.toggleImage.useMutation({
    onSuccess: () => { success('Image updated'); utils.getImages.invalidate(); utils.getActiveImages.invalidate(); },
    onError: (err) => error(err.message),
  });

  const addMutation = trpc.addImage.useMutation({
    onSuccess: () => { utils.getImages.invalidate(); utils.getActiveImages.invalidate(); },
    onError: (err) => error(err.message),
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const validFiles = Array.from(files).filter((f) => {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      return validTypes.includes(f.type) && f.size <= 5 * 1024 * 1024;
    });
    if (validFiles.length !== files.length) error('Some files skipped (max 5MB, jpg/png/gif/webp only)');
    setPreviewFiles(validFiles);
  };

  const handleUpload = async () => {
    if (previewFiles.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      previewFiles.forEach((f) => formData.append('images', f));
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.paths) {
        for (const path of data.paths) await addMutation.mutateAsync({ path });
        success(`${data.paths.length} image(s) uploaded`);
        setPreviewFiles([]);
      }
    } catch (err: any) {
      error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-900/80 rounded-xl p-6 border border-green-500/20 border-dashed">
        <div className="text-center">
          <Upload className="w-10 h-10 text-green-400 mx-auto mb-3" />
          <p className="text-white font-medium mb-2">Upload Images</p>
          <p className="text-gray-400 text-sm mb-4">JPG, PNG, GIF, WebP (max 5MB each). Upload once, use anywhere.</p>
          <input type="file" multiple accept="image/*" onChange={handleFileSelect} className="hidden" id="image-upload" />
          <label htmlFor="image-upload"
            className="inline-block px-6 py-2.5 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg cursor-pointer hover:bg-green-500/20 transition-all text-sm font-medium">
            Select Files
          </label>
        </div>
        {previewFiles.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-gray-400 mb-2">{previewFiles.length} file(s) selected</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {previewFiles.map((f, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black text-sm text-gray-300">
                  <span className="truncate max-w-[150px]">{f.name}</span>
                  <button onClick={() => setPreviewFiles((prev) => prev.filter((_, idx) => idx !== i))}><X className="w-3 h-3 hover:text-red-400" /></button>
                </div>
              ))}
            </div>
            <button onClick={handleUpload} disabled={uploading}
              className="px-6 py-2.5 bg-green-500 text-black font-bold rounded-lg hover:bg-green-400 transition-all disabled:opacity-50 flex items-center gap-2 mx-auto text-sm">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-12"><Loader2 className="w-8 h-8 animate-spin mx-auto text-green-400" /></div>
      ) : images?.length ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="group relative aspect-video rounded-xl overflow-hidden border border-gray-800 hover:border-green-500/50 transition-all bg-gray-950">
              <img src={img.path} alt="Uploaded" className="w-full h-full object-contain p-2"
                onError={(e) => { (e.target as HTMLImageElement).src = '/uploads/logo-bd.png'; }} />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => toggleMutation.mutate({ id: img.id, isActive: !img.isActive })}
                  className={`p-2 rounded-lg transition-all ${img.isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`} title={img.isActive ? 'Active' : 'Inactive'}>
                  {img.isActive ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                </button>
                <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate({ id: img.id }); }}
                  className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {img.isActive && (
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-green-500/80 text-black text-xs font-bold">Active</div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">No images uploaded yet</div>
      )}
    </div>
  );
}

// ========== SETTINGS TAB ==========
function SettingsTab() {
  const { data: settings, isLoading } = trpc.getSettings.useQuery();
  const utils = trpc.useUtils();
  const { success, error } = useToast();

  const [form, setForm] = useState({
    title: '', subtitle: '', description: '', contactPhone: '', whatsappLink: '',
    tiktokLink: '', instagramLink: '', facebookLink: ''
  });

  useEffect(() => {
    if (settings) {
      setForm({
        title: settings.title, subtitle: settings.subtitle, description: settings.description,
        contactPhone: settings.contactPhone, whatsappLink: settings.whatsappLink,
        tiktokLink: settings.tiktokLink, instagramLink: settings.instagramLink, facebookLink: settings.facebookLink
      });
    }
  }, [settings]);

  const updateMutation = trpc.updateSettings.useMutation({
    onSuccess: () => { success('Settings saved'); utils.getSettings.invalidate(); },
    onError: (err) => error(err.message),
  });

  if (isLoading) return <div className="text-center py-12"><Loader2 className="w-8 h-8 animate-spin mx-auto text-green-400" /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      {/* General Settings */}
      <div className="bg-gray-900/80 rounded-xl p-6 border border-green-500/20 space-y-5">
        <h3 className="text-white font-semibold flex items-center gap-2"><Settings className="w-4 h-4 text-green-400" /> General</h3>
        <div>
          <label className="block text-green-400 text-sm font-medium mb-2">Title</label>
          <input type="text" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-green-500/20 text-white focus:outline-none focus:border-green-500" />
        </div>
        <div>
          <label className="block text-green-400 text-sm font-medium mb-2">Subtitle</label>
          <input type="text" value={form.subtitle} onChange={(e) => setForm(p => ({ ...p, subtitle: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-green-500/20 text-white focus:outline-none focus:border-green-500" />
        </div>
        <div>
          <label className="block text-green-400 text-sm font-medium mb-2">Description</label>
          <textarea value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} rows={4}
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-green-500/20 text-white focus:outline-none focus:border-green-500 resize-none" />
        </div>
        <div>
          <label className="block text-green-400 text-sm font-medium mb-2 flex items-center gap-2"><Phone className="w-4 h-4" /> Contact Phone</label>
          <input type="text" value={form.contactPhone} onChange={(e) => setForm(p => ({ ...p, contactPhone: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-green-500/20 text-white focus:outline-none focus:border-green-500" />
        </div>
        <div>
          <label className="block text-green-400 text-sm font-medium mb-2 flex items-center gap-2"><MessageCircle className="w-4 h-4" /> WhatsApp Link</label>
          <input type="text" value={form.whatsappLink} onChange={(e) => setForm(p => ({ ...p, whatsappLink: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-green-500/20 text-white focus:outline-none focus:border-green-500" />
        </div>
      </div>

      {/* Social Media */}
      <div className="bg-gray-900/80 rounded-xl p-6 border border-green-500/20 space-y-5">
        <h3 className="text-white font-semibold flex items-center gap-2"><ExternalLink className="w-4 h-4 text-green-400" /> Social Media Links</h3>
        <p className="text-gray-500 text-xs">Leave empty to hide a platform from the website.</p>

        <div>
          <label className="block text-pink-400 text-sm font-medium mb-2 flex items-center gap-2"><Play className="w-4 h-4" /> TikTok URL</label>
          <input type="text" value={form.tiktokLink} onChange={(e) => setForm(p => ({ ...p, tiktokLink: e.target.value }))}
            placeholder="https://www.tiktok.com/@username"
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-pink-500/20 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500" />
        </div>
        <div>
          <label className="block text-purple-400 text-sm font-medium mb-2 flex items-center gap-2"><Instagram className="w-4 h-4" /> Instagram URL</label>
          <input type="text" value={form.instagramLink} onChange={(e) => setForm(p => ({ ...p, instagramLink: e.target.value }))}
            placeholder="https://www.instagram.com/username"
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-purple-500/20 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500" />
        </div>
        <div>
          <label className="block text-blue-400 text-sm font-medium mb-2 flex items-center gap-2"><Facebook className="w-4 h-4" /> Facebook URL</label>
          <input type="text" value={form.facebookLink} onChange={(e) => setForm(p => ({ ...p, facebookLink: e.target.value }))}
            placeholder="https://www.facebook.com/pagename"
            className="w-full px-4 py-2.5 rounded-lg bg-black border border-blue-500/20 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500" />
        </div>
      </div>

      <button onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending}
        className="px-6 py-2.5 bg-green-500 text-black font-bold rounded-lg hover:bg-green-400 transition-all disabled:opacity-50 flex items-center gap-2 text-sm">
        {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save All Settings
      </button>
    </div>
  );
}

// ========== MAIN ADMIN PAGE ==========
export function AdminPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));
  const [activeTab, setActiveTab] = useState<Tab>('reservations');

  const handleLogin = (newToken: string) => {
    localStorage.setItem('admin_token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
  };

  if (!token) return <AdminLogin onLogin={handleLogin} />;

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'reservations', label: 'Reservations', icon: <Users className="w-4 h-4" /> },
    { key: 'laptops', label: 'Laptops', icon: <Laptop className="w-4 h-4" /> },
    { key: 'images', label: 'Images', icon: <Image className="w-4 h-4" /> },
    { key: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-black">
      <header className="border-b border-green-500/20 bg-gray-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/')}
                className="p-2 rounded-lg hover:bg-green-500/10 text-green-400 transition-all">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <Shield className="w-5 h-5 text-green-400" />
              <h1 className="text-lg font-bold text-white hidden sm:block">Admin Dashboard</h1>
            </div>
            <button onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.key ? 'bg-green-500 text-black' : 'bg-gray-900 text-gray-400 hover:text-green-400 hover:bg-gray-800'
              }`}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'reservations' && <ReservationsTab />}
        {activeTab === 'laptops' && <LaptopsTab />}
        {activeTab === 'images' && <ImagesTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
}
