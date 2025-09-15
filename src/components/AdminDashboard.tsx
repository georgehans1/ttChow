"use client";
import { useState } from 'react';
import { Users, ShoppingBag, ChefHat, Plus, Edit, Trash2, Clock, Package, CheckCircle, Calendar, TrendingUp, CalendarDays, Store } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { toast } from 'sonner';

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
}

interface Customer {
  id: string;
  name: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  lastOrder: string;
}

// Mock data with Ghana Cedi and authentic Ghanaian lunch dishes
const mockMenu: MenuItem[] = [
  {
    id: '1',
    name: 'Jollof Rice',
    description: 'Aromatic rice cooked in rich tomato sauce with spices, served with choice of protein',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Standard portion with chicken' },
      { name: 'Premium', price: 50.00, description: 'Larger portion with premium meat and extra sides' }
    ],
    category: 'Rice Dishes',
    image: 'https://images.unsplash.com/photo-1665332195309-9d75071138f0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqb2xsb2YlMjByaWNlJTIwd2VzdCUyMGFmcmljYW4lMjBmb29kfGVufDF8fHx8MTc1NjQ5NDEyOHww&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    vendorId: 'vendor-1',
    options: {
      spiceLevel: ['Mild', 'Medium', 'Hot'],
      extras: [
        { name: 'Boiled Egg', price: 3.00 },
        { name: 'Fried Plantain', price: 5.00 },
        { name: 'Coleslaw', price: 4.00 }
      ]
    }
  },
  {
    id: '2',
    name: 'Banku with Tilapia',
    description: 'Traditional fermented corn and cassava dough with grilled tilapia and pepper sauce',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Single fish with banku and pepper' },
      { name: 'Premium', price: 50.00, description: 'Double fish with extra banku and okro stew' }
    ],
    category: 'Traditional Staples',
    image: 'https://images.unsplash.com/photo-1642741580389-87dd75d913f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYW5rdSUyMHRpbGFwaWElMjBnaGFuYSUyMGZpc2h8ZW58MXx8fHwxNzU2NDk0MTMyfDA&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    vendorId: 'vendor-2',
    options: {
      spiceLevel: ['Mild', 'Medium', 'Hot', 'Extra Hot'],
      extras: [
        { name: 'Extra Fish', price: 15.00 },
        { name: 'Okro Stew', price: 8.00 }
      ]
    }
  }
];

const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    customerName: 'John Doe',
    customerEmail: 'customer@example.com',
    items: [
      {
        menuItem: mockMenu[0],
        quantity: 1,
        options: { size: 'Large', extras: ['Grilled Chicken', 'Fried Plantain'] },
        notes: 'Extra spicy please'
      }
    ],
    total: 45.00,
    status: 'preparing',
    orderDate: '2025-08-29T10:30:00Z',
    estimatedTime: '15 mins'
  },
  {
    id: 'ORD-002',
    customerName: 'Jane Smith',
    customerEmail: 'jane@example.com',
    items: [
      {
        menuItem: mockMenu[1],
        quantity: 1,
        options: { spiceLevel: 'Hot', extras: ['Extra Fish'] }
      }
    ],
    total: 50.00,
    status: 'pending',
    orderDate: '2025-08-29T09:15:00Z'
  }
];

const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'customer@example.com',
    totalOrders: 15,
    totalSpent: 425.50,
    lastOrder: '2025-08-29T10:30:00Z'
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    totalOrders: 8,
    totalSpent: 240.00,
    lastOrder: '2025-08-29T09:15:00Z'
  },
  {
    id: '3',
    name: 'Bob Johnson',
    email: 'bob@example.com',
    totalOrders: 22,
    totalSpent: 680.75,
    lastOrder: '2025-08-29T08:45:00Z'
  }
];

const mockVendors: Vendor[] = [
  {
    id: 'vendor-1',
    name: 'Mama Ama Kitchen',
    phone: '+233241234567',
    location: 'East Legon, Accra',
    email: 'vendor1@example.com',
    isActive: true,
    orderingDeadline: '15:00', // 3:00 PM
    createdAt: '2025-01-01T00:00:00Z',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwa2l0Y2hlbiUyMGFmcmljYW58ZW58MXx8fHwxNzU2NDk0NzU1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    description: 'Authentic Ghanaian home-style cooking with recipes passed down through generations.',
    rating: 4.8,
    preparationTime: 25
  },
  {
    id: 'vendor-2',
    name: 'Kofi\'s Chop Bar',
    phone: '+233244567890',
    location: 'Osu, Accra',
    email: 'vendor2@example.com',
    isActive: true,
    orderingDeadline: '16:00', // 4:00 PM
    createdAt: '2025-01-01T00:00:00Z',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwZGluaW5nJTIwcm9vbXxlbnwxfHx8fDE3NTY0OTQ3NjB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    description: 'Traditional chop bar serving hearty portions of local favorites at great prices.',
    rating: 4.5,
    preparationTime: 30
  },
  {
    id: 'vendor-3',
    name: 'Auntie Sarah\'s Place',
    phone: '+233201234567',
    location: 'Tema, Accra',
    email: 'vendor3@example.com',
    isActive: false,
    orderingDeadline: '10:30',
    createdAt: '2025-01-15T00:00:00Z',
    description: 'Family-owned restaurant specializing in Northern Ghanaian cuisine.',
    rating: 4.3,
    preparationTime: 35
  }
];

function VendorDialog({ vendor, onSave, onDelete }: { 
  vendor?: Vendor; 
  onSave: (vendor: Vendor) => void;
  onDelete?: (id: string) => void;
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

  const handleSave = () => {
    if (!formData.name || !formData.phone || !formData.location || !formData.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    onSave({
      id: vendor?.id || `vendor-${Date.now()}`,
      createdAt: vendor?.createdAt || new Date().toISOString(),
      ...formData
    } as Vendor);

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

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive || false}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
            <Label htmlFor="isActive">Active</Label>
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          {vendor && onDelete && (
            <Button
              variant="destructive"
              onClick={() => {
                onDelete(vendor.id);
                setIsOpen(false);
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
            <Button onClick={handleSave}>
              {vendor ? 'Update' : 'Add'} Vendor
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [menu, setMenu] = useState<MenuItem[]>(mockMenu);
  const [customers] = useState<Customer[]>(mockCustomers);
  const [vendors, setVendors] = useState<Vendor[]>(mockVendors);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showAllTimeStats, setShowAllTimeStats] = useState(false);

  // Filter orders by selected date
  const getOrdersForDate = (date: string) => {
    return orders.filter(order => {
      const orderDate = new Date(order.orderDate).toISOString().split('T')[0];
      return orderDate === date;
    });
  };

  const ordersToShow = showAllTimeStats ? orders : getOrdersForDate(selectedDate);

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
    toast.success(`Order ${orderId} updated to ${newStatus}`);
  };

  const handleSaveVendor = (vendor: Vendor) => {
    const existingIndex = vendors.findIndex(v => v.id === vendor.id);
    if (existingIndex >= 0) {
      setVendors(vendors.map(v => v.id === vendor.id ? vendor : v));
      toast.success('Vendor updated successfully');
    } else {
      setVendors([...vendors, vendor]);
      toast.success('Vendor added successfully');
    }
  };

  const handleDeleteVendor = (id: string) => {
    setVendors(vendors.filter(v => v.id !== id));
    toast.success('Vendor deleted successfully');
  };

  const toggleVendorStatus = (id: string) => {
    setVendors(vendors.map(v => 
      v.id === id ? { ...v, isActive: !v.isActive } : v
    ));
    toast.success('Vendor status updated');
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

  const totalRevenue = ordersToShow.reduce((sum, order) => sum + order.total, 0);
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
                          <p className="text-sm text-gray-600">{order.customerName} • {order.customerEmail}</p>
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
              <VendorDialog onSave={handleSaveVendor} />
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
                    <TableHead>Total Orders</TableHead>
                    <TableHead>Total Spent</TableHead>
                    <TableHead>Last Order</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell>{customer.email}</TableCell>
                      <TableCell>{customer.totalOrders}</TableCell>
                      <TableCell>GH₵ {customer.totalSpent.toFixed(2)}</TableCell>
                      <TableCell>{new Date(customer.lastOrder).toLocaleDateString()}</TableCell>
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