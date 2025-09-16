"use client";
import { useEffect, useMemo, useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Switch } from './ui/switch';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ChefHat, Plus, Edit, Trash2, Clock, Package, CheckCircle, Calendar, Settings, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../App';
import { uploadImageFile } from '@/lib/storage';
import { db } from '@/lib/firebase';
import { collection, deleteDoc, doc, onSnapshot, query, setDoc, updateDoc, where, getDoc } from 'firebase/firestore';

// Types
interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceTiers: { name: string; price: number; description?: string }[];
  category: string;
  image: string;
  available: boolean;
  availableToday: boolean;
  vendorId: string;
  options?: {
    spiceLevel?: string[];
    size?: string[];
    extras?: { name: string; price: number }[];
  };
}

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: {
    menuItem: MenuItem;
    quantity: number;
    options: Record<string, any>;
    notes?: string;
  }[];
  total: number;
  status: 'pending' | 'preparing' | 'completed';
  orderDate: string;
  estimatedTime?: string;
  vendorId: string;
}

interface VendorSettings {
  orderingDeadline: string;
  isAcceptingOrders: boolean;
  preparationTime: number; // in minutes
}

function MenuItemDialog({ item, onSave, onDelete }: { 
  item?: MenuItem; 
  onSave: (item: MenuItem) => void;
  onDelete?: (id: string) => void;
}) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MenuItem>>(
    item || {
      name: '',
      description: '',
      priceTiers: [
        { name: 'Regular', price: 40.00, description: 'Standard portion' },
        { name: 'Premium', price: 50.00, description: 'Large portion with extras' }
      ],
      category: '',
      image: '',
      available: true,
      availableToday: true,
      vendorId: user?.vendorId || ''
    }
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!formData.name || !formData.description || !formData.priceTiers || formData.priceTiers.length === 0 || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      let imageUrl = formData.image || '';
      if (imageFile) {
        imageUrl = await uploadImageFile(imageFile, `vendors/${user?.vendorId || 'unknown'}/menu`);
      }

      const toSave: MenuItem = {
        id: item?.id || `v${user?.vendorId}-${Date.now()}`,
        vendorId: user?.vendorId || '',
        image: imageUrl,
        name: formData.name!,
        description: formData.description!,
        priceTiers: formData.priceTiers!,
        category: formData.category!,
        available: formData.available ?? true,
        availableToday: formData.availableToday ?? true,
      };

      await setDoc(doc(db, 'menu', toSave.id), toSave as any, { merge: true });

      onSave(toSave);

      setIsOpen(false);
      if (!item) {
        setFormData({
          name: '',
          description: '',
          priceTiers: [
            { name: 'Regular', price: 40.00, description: 'Standard portion' },
            { name: 'Premium', price: 50.00, description: 'Large portion with extras' }
          ],
          category: '',
          image: '',
          available: true,
          availableToday: true,
          vendorId: user?.vendorId || ''
        });
        setImageFile(null);
      }
      toast.success('Menu item saved');
    } catch (e: any) {
      toast.error(e.message || 'Failed to save item');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addPriceTier = () => {
    const newTiers = [...(formData.priceTiers || [])];
    newTiers.push({ name: 'Custom', price: 40.00, description: 'Custom option' });
    setFormData({ ...formData, priceTiers: newTiers });
  };

  const removePriceTier = (index: number) => {
    const newTiers = formData.priceTiers?.filter((_, i) => i !== index) || [];
    setFormData({ ...formData, priceTiers: newTiers });
  };

  const updatePriceTier = (index: number, field: string, value: any) => {
    const newTiers = [...(formData.priceTiers || [])];
    newTiers[index] = { ...newTiers[index], [field]: value };
    setFormData({ ...formData, priceTiers: newTiers });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {item ? (
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Menu Item
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? 'Edit Menu Item' : 'Add Menu Item'}</DialogTitle>
          <DialogDescription>
            {item ? 'Update the menu item details' : 'Add a new item to your menu'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter item name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter item description"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Image</Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select 
              value={formData.category || ''} 
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Rice Dishes">Rice Dishes</SelectItem>
                <SelectItem value="Traditional Staples">Traditional Staples</SelectItem>
                <SelectItem value="Soup Dishes">Soup Dishes</SelectItem>
                <SelectItem value="Bean Dishes">Bean Dishes</SelectItem>
                <SelectItem value="Sides">Sides</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Price Tiers</Label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={addPriceTier}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Tier
              </Button>
            </div>
            <div className="space-y-3">
              {(formData.priceTiers || []).map((tier, index) => (
                <div key={index} className="border rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Tier {index + 1}</span>
                    {formData.priceTiers && formData.priceTiers.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removePriceTier(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Tier name"
                      value={tier.name}
                      onChange={(e) => updatePriceTier(index, 'name', e.target.value)}
                    />
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Price"
                      value={tier.price}
                      onChange={(e) => updatePriceTier(index, 'price', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <Input
                    placeholder="Description (optional)"
                    value={tier.description || ''}
                    onChange={(e) => updatePriceTier(index, 'description', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="available"
                checked={formData.available || false}
                onCheckedChange={(checked) => setFormData({ ...formData, available: checked })}
              />
              <Label htmlFor="available">Generally Available</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="availableToday"
                checked={formData.availableToday || false}
                onCheckedChange={(checked) => setFormData({ ...formData, availableToday: checked })}
              />
              <Label htmlFor="availableToday">Available Today</Label>
            </div>
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          {item && onDelete && (
            <Button
              variant="destructive"
              onClick={async () => {
                try {
                  await deleteDoc(doc(db, 'menu', item.id));
                  onDelete(item.id);
                  setIsOpen(false);
                } catch (e: any) {
                  toast.error(e.message || 'Failed to delete item');
                }
              }}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          )}
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : item ? 'Update' : 'Add'} Item
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function VendorSettingsDialog({ settings, onSave }: {
  settings: { orderingDeadline: string; isAcceptingOrders: boolean; preparationTime: number };
  onSave: (settings: { orderingDeadline: string; isAcceptingOrders: boolean; preparationTime: number }) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState(settings);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleSave = () => {
    onSave(formData);
    setIsOpen(false);
    toast.success('Settings updated successfully');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Vendor Settings</DialogTitle>
          <DialogDescription>
            Configure your restaurant settings
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="deadline">Ordering Deadline</Label>
            <Input
              id="deadline"
              type="time"
              value={formData.orderingDeadline}
              onChange={(e) => setFormData({ ...formData, orderingDeadline: e.target.value })}
            />
            <p className="text-xs text-gray-500">Orders will close at this time daily</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prepTime">Preparation Time (minutes)</Label>
            <Input
              id="prepTime"
              type="number"
              value={formData.preparationTime}
              onChange={(e) => setFormData({ ...formData, preparationTime: parseInt(e.target.value) || 30 })}
              placeholder="30"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="accepting"
              checked={formData.isAcceptingOrders}
              onCheckedChange={(checked) => setFormData({ ...formData, isAcceptingOrders: checked })}
            />
            <Label htmlFor="accepting">Currently Accepting Orders</Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function VendorDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [vendorSettings, setVendorSettings] = useState<VendorSettings>({
    orderingDeadline: '11:00',
    isAcceptingOrders: true,
    preparationTime: 30
  });

  // Subscribe to vendor settings from vendor doc to stay in sync with Admin
  useEffect(() => {
    if (!user?.vendorId) return;
    const vref = doc(db, 'vendors', user.vendorId);
    const unsub = onSnapshot(vref, (snap) => {
      if (snap.exists()) {
        const v = snap.data() as any;
        setVendorSettings({
          orderingDeadline: v.orderingDeadline || '11:00',
          isAcceptingOrders: v.isActive ?? true,
          preparationTime: v.preparationTime || 30,
        });
      }
    });
    return () => unsub();
  }, [user?.vendorId]);

  // Persist vendor settings changes
  const handleSaveVendorSettings = async (settings: VendorSettings) => {
    setVendorSettings(settings);
    try {
      if (!user?.vendorId) return;
      await updateDoc(doc(db, 'vendors', user.vendorId), {
        orderingDeadline: settings.orderingDeadline,
        isActive: settings.isAcceptingOrders,
        preparationTime: settings.preparationTime,
      });
      toast.success('Settings saved');
    } catch (e: any) {
      toast.error(e.message || 'Failed to save settings');
    }
  };

  // Subscribe to this vendor's data
  useEffect(() => {
    if (!user?.vendorId) return;
    const qMenu = query(collection(db, 'menu'), where('vendorId', '==', user.vendorId));
    const unsubMenu = onSnapshot(qMenu, (snap) => {
      const list: MenuItem[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setMenu(list);
    });

    const qOrders = query(collection(db, 'orders'), where('vendorId', '==', user.vendorId));
    const unsubOrders = onSnapshot(qOrders, (snap) => {
      const list: Order[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setOrders(list);
    });

    return () => {
      unsubMenu();
      unsubOrders();
    };
  }, [user?.vendorId]);

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      toast.success(`Order ${orderId} updated to ${newStatus}`);
    } catch (e: any) {
      toast.error(e.message || 'Failed to update order');
    }
  };

  const handleSaveMenuItem = (item: MenuItem) => {
    const existingIndex = menu.findIndex(m => m.id === item.id);
    if (existingIndex >= 0) {
      setMenu(menu.map(m => m.id === item.id ? item : m));
      toast.success('Menu item updated successfully');
    } else {
      setMenu([...menu, item]);
      toast.success('Menu item added successfully');
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'menu', id));
      toast.success('Menu item deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete item');
    }
  };

  const toggleMenuItemToday = async (id: string) => {
    try {
      const itm = menu.find(m => m.id === id);
      if (!itm) return;
      await updateDoc(doc(db, 'menu', id), { availableToday: !itm.availableToday });
      toast.success('Menu availability updated');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update availability');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'preparing': return <Package className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const preparingOrders = orders.filter(o => o.status === 'preparing').length;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <div className="flex justify_between items-start">
          <div>
            <h2 className="text-2xl mb-2">Welcome, {user?.name}!</h2>
            <p className="text-gray-600">Manage your restaurant orders and menu</p>
          </div>
          <VendorSettingsDialog settings={vendorSettings} onSave={handleSaveVendorSettings} />
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingOrders}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Preparing</CardTitle>
            <Package className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{preparingOrders}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedOrders}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <ShoppingBag className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">GH₵{totalRevenue.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="orders" className="space-y-6">
        <TabsList className="grid w_full grid-cols-2">
          <TabsTrigger value="orders">
            <ShoppingBag className="h-4 w-4 mr-2" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="menu">
            <ChefHat className="h-4 w-4 mr-2" />
            Menu
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-6">
          <div className="flex justify_between items-center">
            <h3 className="text-lg font-semibold">Order Management</h3>
          </div>

          {orders.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                No orders yet today.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex justify_between items-start">
                      <div>
                        <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                        <CardDescription>
                          {order.customerName} • {new Date(order.orderDate).toLocaleString()}
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusIcon(order.status)}
                          <span className="ml-1 capitalize">{order.status}</span>
                        </Badge>
                        <span className="font-semibold text-orange-600">GH₵{order.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="text-sm">
                            <span className="font-medium">{item.menuItem.name}</span>
                            <span className="text-gray-500"> × {item.quantity}</span>
                            {item.options.priceTier && (
                              <span className="text-gray-500"> • {item.options.priceTier}</span>
                            )}
                            {item.notes && <p className="text-xs text-gray-500 ml-2">Note: {item.notes}</p>}
                          </div>
                        ))}
                      </div>

                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'pending')}
                          disabled={order.status === 'pending'}
                        >
                          Pending
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'preparing')}
                          disabled={order.status === 'preparing'}
                        >
                          Preparing
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'completed')}
                          disabled={order.status === 'completed'}
                        >
                          Completed
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="menu" className="space-y-6">
          <div className="flex justify_between items-center">
            <h3 className="text-lg font-semibold">Menu Management</h3>
            <MenuItemDialog onSave={handleSaveMenuItem} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menu.map((item) => (
              <Card key={item.id} className={!item.available ? 'opacity-60' : ''}>
                <div className="aspect-video overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardHeader>
                  <div className="flex justify_between items-start">
                    <div>
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                      <CardDescription className="mt-1">{item.description}</CardDescription>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <Badge variant={item.available ? 'default' : 'secondary'}>
                        {item.available ? 'Available' : 'Unavailable'}
                      </Badge>
                      <Badge variant={item.availableToday ? 'default' : 'destructive'}>
                        {item.availableToday ? 'Today' : 'Not Today'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify_between items-center">
                    <div>
                      <div className="text-lg font-semibold text-orange-600">
                        From GH₵{item.priceTiers[0].price.toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {item.priceTiers.length} price option{item.priceTiers.length > 1 ? 's' : ''} • {item.category}
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <div className="flex space-x-2">
                        <MenuItemDialog 
                          item={item} 
                          onSave={handleSaveMenuItem}
                          onDelete={handleDeleteMenuItem}
                        />
                      </div>
                      <Button
                        variant={item.availableToday ? "destructive" : "default"}
                        size="sm"
                        onClick={() => toggleMenuItemToday(item.id)}
                      >
                        {item.availableToday ? 'Disable Today' : 'Enable Today'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}