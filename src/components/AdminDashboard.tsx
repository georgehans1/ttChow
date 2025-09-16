"use client";
import { useState, useEffect } from 'react';
import { Users, ShoppingBag, ChefHat, Plus, Edit, Trash2, Clock, Package, CheckCircle, Calendar, TrendingUp, CalendarDays, Store, Link as LinkIcon, UploadCloud } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { toast } from 'sonner';
import { uploadImageFile } from '@/lib/storage';
import { db } from '@/lib/firebase';
import { collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc, query, where } from 'firebase/firestore';

// Types
interface Vendor {
  id: string;
  name: string;
  phone: string;
  location: string;
  email: string;
  isActive: boolean;
  orderingDeadline: string;
  createdAt: string;
  image?: string;
  description?: string;
  rating?: number;
  preparationTime?: number;
}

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
  customerName?: string;
  customerEmail?: string;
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
}

interface Customer {
  id: string;
  name: string;
  email: string;
  totalOrders?: number;
  totalSpent?: number;
  lastOrder?: string;
}

function VendorDialog({ vendor, onSave, onDelete, onResetLink }: { 
  vendor?: Vendor; 
  onSave: (vendor: Vendor) => void;
  onDelete?: (id: string) => void;
  onResetLink?: (payload: { email: string; link: string }) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Vendor>>(
    vendor || {
      name: '',
      phone: '',
      location: '',
      email: '',
      isActive: true,
      orderingDeadline: '11:00',
      description: ''
    }
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [resetLink, setResetLink] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!formData.name || !formData.phone || !formData.location || !formData.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      let imageUrl = formData.image;
      if (imageFile) {
        imageUrl = await uploadImageFile(imageFile, `vendors`);
      }

      // Call admin API to create vendor and get password reset link
      const res = await fetch('/api/admin/createVendor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          location: formData.location,
          description: formData.description || '',
          orderingDeadline: formData.orderingDeadline || '11:00',
          image: imageUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create vendor');

      setResetLink(data.resetLink);
      if (onResetLink && formData.email) {
        onResetLink({ email: formData.email, link: data.resetLink });
      }

      const toSave: Vendor = {
        id: vendor?.id || data.uid,
        createdAt: vendor?.createdAt || new Date().toISOString(),
        image: imageUrl || undefined,
        isActive: formData.isActive ?? true,
        name: formData.name!,
        phone: formData.phone!,
        location: formData.location!,
        email: formData.email!,
        orderingDeadline: formData.orderingDeadline || '11:00',
        description: formData.description,
      } as Vendor;

      await setDoc(doc(db, 'vendors', toSave.id), toSave as any, { merge: true });
      onSave(toSave);

      toast.success('Vendor saved. Password reset link generated.');
      setIsOpen(false);
      if (!vendor) {
        setFormData({
          name: '',
          phone: '',
          location: '',
          email: '',
          isActive: true,
          orderingDeadline: '11:00',
          description: ''
        });
        setImageFile(null);
      }
    } catch (e: any) {
      toast.error(e.message || 'Failed to save vendor');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {vendor ? (
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Vendor
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{vendor ? 'Edit Vendor' : 'Add Vendor'}</DialogTitle>
          <DialogDescription>
            {vendor ? 'Update the vendor details' : 'Add a new vendor to the platform'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter vendor name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter email address"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Enter phone number"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location || ''}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Enter location"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="orderingDeadline">Ordering Deadline</Label>
            <Input
              id="orderingDeadline"
              type="time"
              value={formData.orderingDeadline || ''}
              onChange={(e) => setFormData({ ...formData, orderingDeadline: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter vendor description"
            />
          </div>

          <div className="space-y-2">
            <Label>Image</Label>
            <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            {formData.image && !imageFile && (
              <p className="text-xs text-gray-500">Existing image will be kept unless a new image is uploaded.</p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive || false}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
            <Label htmlFor="isActive">Active</Label>
          </div>

          {resetLink && (
            <div className="rounded-md border p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <LinkIcon className="h-4 w-4" />
                  <span className="truncate max-w-[260px]">{resetLink}</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(resetLink)}
                >
                  Copy
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">You can also find this link attached to the vendor row after saving.</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between">
          {vendor && onDelete && (
            <Button
              variant="destructive"
              onClick={async () => {
                try {
                  await deleteDoc(doc(db, 'vendors', vendor.id));
                  onDelete(vendor.id);
                  setIsOpen(false);
                } catch (e: any) {
                  toast.error(e.message || 'Failed to delete vendor');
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
              {isSubmitting ? 'Saving...' : vendor ? 'Update' : 'Add'} Vendor
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showAllTimeStats, setShowAllTimeStats] = useState(false);
  const [recentResetLink, setRecentResetLink] = useState<{ email: string; link: string } | null>(null);

  useEffect(() => {
    const unsubVendors = onSnapshot(collection(db, 'vendors'), (snap) => {
      const list: Vendor[] = snap.docs.map((d) => d.data() as Vendor);
      setVendors(list);
    });
    const unsubMenu = onSnapshot(collection(db, 'menu'), (snap) => {
      const list: MenuItem[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setMenu(list);
    });
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      const list: Order[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setOrders(list);
    });
    const qCustomers = query(collection(db, 'users'), where('role', '==', 'customer'));
    const unsubCustomers = onSnapshot(qCustomers, (snap) => {
      const list: Customer[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      setCustomers(list);
    });
    return () => {
      unsubVendors();
      unsubMenu();
      unsubOrders();
      unsubCustomers();
    };
  }, []);

  // Filter orders by selected date
  const getOrdersForDate = (date: string) => {
    return orders.filter(order => {
      const orderDate = new Date(order.orderDate).toISOString().split('T')[0];
      return orderDate === date;
    });
  };

  const ordersToShow = showAllTimeStats ? orders : getOrdersForDate(selectedDate);

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      toast.success(`Order ${orderId} updated to ${newStatus}`);
    } catch (e: any) {
      toast.error(e.message || 'Failed to update order');
    }
  };

  const handleSaveVendor = async (vendor: Vendor) => {
    try {
      await setDoc(doc(db, 'vendors', vendor.id), vendor as any, { merge: true });
      toast.success('Vendor saved');
    } catch (e: any) {
      toast.error(e.message || 'Failed to save vendor');
    }
  };

  const handleDeleteVendor = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'vendors', id));
      toast.success('Vendor deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete vendor');
    }
  };

  const toggleVendorStatus = async (id: string) => {
    try {
      const vendor = vendors.find(v => v.id === id);
      if (!vendor) return;
      await updateDoc(doc(db, 'vendors', id), { isActive: !vendor.isActive });
      toast.success('Vendor status updated');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update status');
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

  const totalRevenue = ordersToShow.reduce((sum, order) => sum + (order.total || 0), 0);
  const avgOrderValue = ordersToShow.length > 0 ? totalRevenue / ordersToShow.length : 0;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your ttChow marketplace platform</p>
        </div>
      </div>

      {/* Date and Stats Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex items-center space-x-2">
          <Calendar className="h-4 w-4" />
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="allTime"
            checked={showAllTimeStats}
            onCheckedChange={setShowAllTimeStats}
          />
          <Label htmlFor="allTime">Show all-time stats</Label>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Total Orders</CardTitle>
              <ShoppingBag className="h-4 w-4 text-gray-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ordersToShow.length}</div>
            <p className="text-xs text-gray-600 mt-1">
              {showAllTimeStats ? 'All time' : 'Today'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">GH₵ {totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-gray-600 mt-1">
              {showAllTimeStats ? 'All time' : 'Today'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Average Order</CardTitle>
              <CalendarDays className="h-4 w-4 text-gray-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">GH₵ {avgOrderValue.toFixed(2)}</div>
            <p className="text-xs text-gray-600 mt-1">Per order</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Active Vendors</CardTitle>
              <Store className="h-4 w-4 text-gray-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vendors.filter(v => v.isActive).length}</div>
            <p className="text-xs text-gray-600 mt-1">Out of {vendors.length} total</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="vendors">Vendors</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ordersToShow.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No orders found for the selected period.</p>
                ) : (
                  ordersToShow.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium">{order.id}</h3>
                            <Badge className={getStatusColor(order.status)}>
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(order.status)}
                                <span className="capitalize">{order.status}</span>
                              </div>
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{order.customerName || ''} {order.customerEmail ? `• ${order.customerEmail}` : ''}</p>
                          <p className="text-sm text-gray-500">{new Date(order.orderDate).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">GH₵ {order.total.toFixed(2)}</p>
                          {order.estimatedTime && (
                            <p className="text-sm text-gray-500">{order.estimatedTime}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 mb-3">
                        {order.items.map((item, index) => (
                          <div key={index} className="text-sm">
                            <span className="font-medium">{item.quantity}x {item.menuItem.name}</span>
                            {item.notes && (
                              <p className="text-gray-600 ml-4">Note: {item.notes}</p>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex space-x-2">
                        {order.status === 'pending' && (
                          <Button 
                            size="sm" 
                            onClick={() => updateOrderStatus(order.id, 'preparing')}
                          >
                            Start Preparing
                          </Button>
                        )}
                        {order.status === 'preparing' && (
                          <Button 
                            size="sm" 
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                          >
                            Mark Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vendors">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Vendors</CardTitle>
              <VendorDialog onSave={handleSaveVendor} onResetLink={(p) => setRecentResetLink(p)} />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {vendors.map((vendor) => (
                  <div key={vendor.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-medium">{vendor.name}</h3>
                          <Badge variant={vendor.isActive ? "default" : "secondary"}>
                            {vendor.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{vendor.email}</p>
                        <p className="text-sm text-gray-600">{vendor.phone}</p>
                        <p className="text-sm text-gray-600">{vendor.location}</p>
                        <p className="text-sm text-gray-500">Deadline: {vendor.orderingDeadline}</p>
                        {vendor.description && (
                          <p className="text-sm text-gray-500 mt-1">{vendor.description}</p>
                        )}
                        {recentResetLink && recentResetLink.email === vendor.email && (
                          <div className="mt-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate max-w-[260px]">{recentResetLink.link}</span>
                              <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(recentResetLink.link)}>Copy</Button>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={vendor.isActive}
                          onCheckedChange={() => toggleVendorStatus(vendor.id)}
                        />
                        <VendorDialog 
                          vendor={vendor} 
                          onSave={handleSaveVendor}
                          onDelete={handleDeleteVendor}
                          onResetLink={(p) => setRecentResetLink(p)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers">
          <Card>
            <CardHeader>
              <CardTitle>Customers</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell>{customer.email}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-4">Order Status Distribution</h4>
                  <div className="space-y-2">
                    {['pending', 'preparing', 'completed'].map((status) => {
                      const count = ordersToShow.filter(o => o.status === status).length;
                      const percentage = ordersToShow.length > 0 ? (count / ordersToShow.length) * 100 : 0;
                      
                      return (
                        <div key={status} className="flex items-center justify-between">
                          <span className="capitalize">{status}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  status === 'pending' ? 'bg-yellow-500' :
                                  status === 'preparing' ? 'bg-blue-500' : 'bg-green-500'
                                }`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Platform Summary</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total Customers</span>
                      <span className="font-medium">{customers.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Vendors</span>
                      <span className="font-medium">{vendors.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Vendors</span>
                      <span className="font-medium">{vendors.filter(v => v.isActive).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Menu Items</span>
                      <span className="font-medium">{menu.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}