import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import api from '@/services/api';

// Minimal service inline (kept local to avoid large refactors)
const festivalService = {
  list: async () => {
    const res = await api.get('/festival-themes');
    return res.data.data;
  },
  create: async (payload: any) => {
    const res = await api.post('/festival-themes', payload);
    return res.data.data;
  },
  update: async (id: string, payload: any) => {
    const res = await api.put(`/festival-themes/${id}`, payload);
    return res.data.data;
  },
  remove: async (id: string) => {
    const res = await api.delete(`/festival-themes/${id}`);
    return res.data.success;
  },
  toggle: async (id: string) => {
    const res = await api.put(`/festival-themes/${id}/toggle`);
    return res.data.data;
  }
};

const AdminFestivalTheme: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [bgFile, setBgFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const activeTheme = useMemo(() => items.find(i => i.isActive), [items]);

  const resolveUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    const base = (api.defaults?.baseURL || '').replace(/\/?api\/?$/, '');
    return `${base}${url}`;
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const list = await festivalService.list();
        setItems(list);
      } catch (e) {
        toast.error('Failed to load themes');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!bgFile) { setPreviewUrl(''); return; }
    const url = URL.createObjectURL(bgFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [bgFile]);

  const handleCreate = async () => {
    if (!name || !startDate || !endDate) {
      toast.error('Please fill name, start and end dates');
      return;
    }
    setSaving(true);
    try {
      let backgroundImage = '';
      if (bgFile) {
        const fd = new FormData();
        fd.append('image', bgFile);
        const up = await api.post('/upload/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        backgroundImage = up.data.data.url; // e.g. /uploads/xxx
      }
      const payload = {
        name,
        description: description || name,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isActive,
        hero: { title: name, backgroundImage },
      };
      const created = await festivalService.create(payload);
      setItems(prev => [created, ...prev]);
      setName(''); setDescription(''); setStartDate(''); setEndDate(''); setIsActive(false); setBgFile(null);
      toast.success('Festival theme created');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to create theme');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const updated = await festivalService.toggle(id);
      setItems(prev => prev.map(i => i._id === updated._id ? updated : { ...i, isActive: false }));
      toast.success(updated.isActive ? 'Activated' : 'Deactivated');
    } catch (e) {
      toast.error('Failed to toggle');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this theme?')) return;
    try {
      await festivalService.remove(id);
      setItems(prev => prev.filter(i => i._id !== id));
      toast.success('Deleted');
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Festival Theme</CardTitle>
          <CardDescription>Upload a background image (gif/png/jpg) and schedule dates.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start">Start Date</Label>
              <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end">End Date</Label>
              <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="flex items-center justify-between md:col-span-2">
              <div>
                <Label className="block mb-1">Active now</Label>
                <p className="text-xs text-muted-foreground">Activating will deactivate other themes.</p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Background Image (gif/png/jpg)</Label>
              <Input type="file" accept="image/*" onChange={(e) => setBgFile(e.target.files?.[0] || null)} />
              {previewUrl && (
                <img src={previewUrl} alt="preview" className="h-32 rounded-md object-cover" />
              )}
            </div>
          </div>
          <Button onClick={handleCreate} disabled={saving}>{saving ? 'Saving...' : 'Create Theme'}</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Themes</CardTitle>
          <CardDescription>Manage and activate a theme.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div>Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-sm text-muted-foreground">No themes yet.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map(item => (
                <div key={item._id} className="border rounded-lg p-3 bg-card">
                  <div className="font-medium mb-1 flex items-center justify-between">
                    <span>{item.name}</span>
                    {item.isActive && <span className="text-xs px-2 py-0.5 rounded bg-green-500 text-white">Active</span>}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">{new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}</div>
                  {item?.hero?.backgroundImage && (
                    <img src={resolveUrl(item.hero.backgroundImage)} alt="bg" className="w-full h-28 object-cover rounded" />
                  )}
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="outline" onClick={() => handleToggle(item._id)}>
                      {item.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(item._id)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {activeTheme && (
        <Card>
          <CardHeader>
            <CardTitle>Currently Shown to Users</CardTitle>
            <CardDescription>This active theme appears as a fixed background on user pages.</CardDescription>
          </CardHeader>
          <CardContent>
            {activeTheme?.hero?.backgroundImage ? (
              <img src={resolveUrl(activeTheme.hero.backgroundImage)} alt="active" className="w-full h-40 object-cover rounded" />
            ) : (
              <div className="text-sm text-muted-foreground">No background image set.</div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminFestivalTheme;
