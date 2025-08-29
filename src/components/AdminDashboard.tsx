import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Switch } from './ui/switch';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Users, ShoppingBag, ChefHat, Plus, Edit, Trash2, Clock, Package, CheckCircle, Calendar, TrendingUp, CalendarDays } from 'lucide-react';
import { toast } from 'sonner';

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
    options: {
      spiceLevel: ['Mild', 'Medium', 'Hot', 'Extra Hot'],
      extras: [
        { name: 'Extra Fish', price: 15.00 },
        { name: 'Okro Stew', price: 8.00 }
      ]
    }
  },
  {
    id: '3',
    name: 'Fufu with Light Soup',
    description: 'Traditional pounded yam and cassava with aromatic light soup and assorted meat',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Single meat with standard fufu' },
      { name: 'Premium', price: 50.00, description: 'Assorted meat with larger fufu portion' }
    ],
    category: 'Traditional Staples',
    image: 'https://images.unsplash.com/photo-1741026079032-7cb660e44bad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmdWZ1JTIwc291cCUyMGFmcmljYW4lMjBmb29kfGVufDF8fHx8MTc1NjQ5NDEzN3ww&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Extra Meat', price: 12.00 },
        { name: 'Fish', price: 10.00 }
      ]
    }
  },
  {
    id: '4',
    name: 'Waakye',
    description: 'Rice and beans cooked with millet leaves, served with stew, gari, and protein',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Standard portion with chicken and egg' },
      { name: 'Premium', price: 50.00, description: 'Large portion with fish, chicken, wele, and extras' }
    ],
    category: 'Rice Dishes',
    image: 'https://images.unsplash.com/photo-1610592309005-0f92c8e39cec?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Sausage', price: 6.00 },
        { name: 'Extra Gari', price: 2.00 },
        { name: 'Shito', price: 3.00 }
      ]
    }
  },
  {
    id: '5',
    name: 'Plantain with Beans Stew',
    description: 'Black-eyed peas cooked in palm oil with fried plantains',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Standard beans with plantain' },
      { name: 'Premium', price: 50.00, description: 'Extra beans, fish, and more plantain' }
    ],
    category: 'Bean Dishes',
    image: 'https://as2.ftcdn.net/jpg/04/65/67/29/1000_F_465672953_ggV2icFWz85mfvV981IXUJhzJQaNVHYb.jpg',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Fish', price: 10.00 },
        { name: 'Gari', price: 2.00 }
      ]
    }
  },
  {
    id: '6',
    name: 'Kenkey with Fish',
    description: 'Fermented corn dumpling served with grilled fish and hot pepper sauce',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'One kenkey ball with single fish' },
      { name: 'Premium', price: 50.00, description: 'Two kenkey balls with double fish and shrimp' }
    ],
    category: 'Traditional Staples',
    image: 'https://images.unsplash.com/photo-1725393325387-07f0d4951528?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxrZW5rZXklMjBmaXNoJTIwZ2hhbmElMjB0cmFkaXRpb25hbCUyMGZvb2R8ZW58MXx8fHwxNzU2NDk0MTU2fDA&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    options: {
      spiceLevel: ['Mild', 'Medium', 'Hot'],
      extras: [
        { name: 'Extra Fish', price: 12.00 },
        { name: 'Shrimp', price: 15.00 }
      ]
    }
  },
  {
    id: '7',
    name: 'Omo Tuo with Groundnut Soup',
    description: 'Rice balls served with rich groundnut soup and assorted meat',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Rice balls with chicken in groundnut soup' },
      { name: 'Premium', price: 50.00, description: 'Extra rice balls with assorted meat and fish' }
    ],
    category: 'Soup Dishes',
    image: 'https://images.unsplash.com/photo-1591100497919-d3f8bab8ffab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbW8lMjB0dW8lMjByaWNlJTIwYmFsbHMlMjBnaGFuYXxlbnwxfHx8fDE3NTY0OTQ0NjB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Extra Meat', price: 12.00 },
        { name: 'Fish', price: 10.00 },
        { name: 'Extra Rice Balls', price: 6.00 }
      ]
    }
  },
  {
    id: '8',
    name: 'Palava Sauce with Rice',
    description: 'Spinach stew with dried fish, served with jasmine rice',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Standard portion with rice and fish' },
      { name: 'Premium', price: 50.00, description: 'Large portion with extra fish and meat' }
    ],
    category: 'Soup Dishes',
    image: 'https://images.unsplash.com/photo-1708782344137-21c48d98dfcc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWxhdmElMjBzYXVjZSUyMGdoYW5hJTIwc3BpbmFjaCUyMHN0ZXd8ZW58MXx8fHwxNzU2NDk0NDY3fDA&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Extra Fish', price: 12.00 },
        { name: 'Meat', price: 15.00 }
      ]
    }
  },
  {
    id: '9',
    name: 'Okro Stew with Banku',
    description: 'Traditional okra stew with tomatoes and fish, served with banku',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Standard okro stew with banku' },
      { name: 'Premium', price: 50.00, description: 'Extra stew with assorted seafood' }
    ],
    category: 'Soup Dishes',
    image: 'https://images.unsplash.com/photo-1650815232474-12d5b9375d63?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxva3JvJTIwc3RldyUyMGdoYW5hJTIwYWZyaWNhbiUyMGZvb2R8ZW58MXx8fHwxNzU2NDk0NDcwfDA&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: false,
    options: {
      extras: [
        { name: 'Crab', price: 20.00 },
        { name: 'Extra Fish', price: 12.00 }
      ]
    }
  },
  {
    id: '10',
    name: 'Kontomire Stew with Ampesi',
    description: 'Taro leaves stew with dried fish served with boiled yam and plantain',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Standard stew with boiled yam' },
      { name: 'Premium', price: 50.00, description: 'Extra stew with yam, plantain, and cassava' }
    ],
    category: 'Soup Dishes',
    image: 'https://images.unsplash.com/photo-1741026079488-f22297dc3036?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxrb250b21pcmUlMjBzdGV3JTIwZ2hhbmElMjB0YXJvJTIwbGVhdmVzfGVufDF8fHx8MTc1NjQ5NDQ3NXww&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Extra Fish', price: 10.00 },
        { name: 'Boiled Egg', price: 3.00 }
      ]
    }
  },
  {
    id: '11',
    name: 'Plain Rice with Stew',
    description: 'Jasmine rice served with rich tomato stew and your choice of protein',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Rice with chicken stew' },
      { name: 'Premium', price: 50.00, description: 'Large portion with beef and extra stew' }
    ],
    category: 'Rice Dishes',
    image: 'https://images.unsplash.com/photo-1640542509430-f529fdfce835?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbGFpbiUyMHJpY2UlMjBnaGFuYSUyMHN0ZXclMjBjaGlja2VufGVufDF8fHx8MTc1NjQ5NDQ3OXww&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Beef', price: 18.00 },
        { name: 'Fried Plantain', price: 5.00 },
        { name: 'Boiled Egg', price: 3.00 }
      ]
    }
  },
  {
    id: '12',
    name: 'Tuo Zaafi with Ayoyo Soup',
    description: 'Northern Ghana millet balls with leafy vegetable soup',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Tuo zaafi with meat soup' },
      { name: 'Premium', price: 50.00, description: 'Extra tuo zaafi with assorted meat and fish' }
    ],
    category: 'Traditional Staples',
    image: 'https://images.unsplash.com/photo-1584789900011-0c3d178c58f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0dW8lMjB6YWFmaSUyMG1pbGxldCUyMHBvcnJpZGdlJTIwZ2hhbmF8ZW58MXx8fHwxNzU2NDk0NDg2fDA&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: true,
    options: {
      extras: [
        { name: 'Guinea Fowl', price: 25.00 },
        { name: 'Dried Fish', price: 8.00 }
      ]
    }
  },
  {
    id: '13',
    name: 'Konkonte with Palm Nut Soup',
    description: 'Cassava flour swallow with rich palm nut soup and meat',
    priceTiers: [
      { name: 'Regular', price: 40.00, description: 'Standard konkonte with chicken palm nut soup' },
      { name: 'Premium', price: 50.00, description: 'Large portion with crab and assorted meat' }
    ],
    category: 'Traditional Staples',
    image: 'https://images.unsplash.com/photo-1606964574834-a1d7040eb561?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxrb25rb250ZSUyMGNhc3NhdmElMjBmbG91ciUyMGdoYW5hJTIwbWVhbHxlbnwxfHx8fDE3NTY0OTQ0OTB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    available: true,
    availableToday: false,
    options: {
      extras: [
        { name: 'Crab', price: 20.00 },
        { name: 'Smoked Fish', price: 12.00 }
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
  },
  {
    id: 'ORD-003',
    customerName: 'Bob Johnson',
    customerEmail: 'bob@example.com',
    items: [
      {
        menuItem: mockMenu[2],
        quantity: 2,
        options: { size: 'Large', extras: ['Extra Meat'] }
      }
    ],
    total: 84.00,
    status: 'completed',
    orderDate: '2025-08-29T08:45:00Z'
  },
  {
    id: 'ORD-004',
    customerName: 'Alice Cooper',
    customerEmail: 'alice@example.com',
    items: [
      {
        menuItem: mockMenu[4],
        quantity: 2,
        options: { spiceLevel: 'Medium', size: 'Regular', extras: ['Groundnuts'] }
      }
    ],
    total: 36.00,
    status: 'completed',
    orderDate: '2025-08-28T10:30:00Z'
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

function MenuItemDialog({ item, onSave, onDelete }: { 
  item?: MenuItem; 
  onSave: (item: MenuItem) => void;
  onDelete?: (id: string) => void;
}) {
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
      availableToday: true
    }
  );

  const handleSave = () => {
    if (!formData.name || !formData.description || !formData.priceTiers || formData.priceTiers.length === 0 || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    onSave({
      id: item?.id || Date.now().toString(),
      ...formData
    } as MenuItem);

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
        availableToday: true
      });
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
            {item ? 'Update the menu item details' : 'Add a new item to the menu'}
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
            <Label htmlFor="image">Image URL</Label>
            <Input
              id="image"
              value={formData.image || ''}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="Enter image URL"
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
              onClick={() => {
                onDelete(item.id);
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
              {item ? 'Update' : 'Add'} Item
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

  const handleDeleteMenuItem = (id: string) => {
    setMenu(menu.filter(m => m.id !== id));
    toast.success('Menu item deleted successfully');
  };

  const toggleMenuItemToday = (id: string) => {
    setMenu(menu.map(m => 
      m.id === id ? { ...m, availableToday: !m.availableToday } : m
    ));
    toast.success('Menu availability updated');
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

  const pendingOrders = ordersToShow.filter(o => o.status === 'pending').length;
  const preparingOrders = ordersToShow.filter(o => o.status === 'preparing').length;
  const completedOrders = ordersToShow.filter(o => o.status === 'completed').length;
  const totalRevenue = ordersToShow.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl mb-2">Admin Dashboard</h2>
        <p className="text-gray-600">Manage orders, menu, and customers</p>
      </div>

      {/* Stats Overview */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Switch
                checked={showAllTimeStats}
                onCheckedChange={setShowAllTimeStats}
              />
              <Label>{showAllTimeStats ? 'All Time Stats' : 'Daily Stats'}</Label>
            </div>
            {!showAllTimeStats && (
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-auto"
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedOrders}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">GH₵{totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                {showAllTimeStats ? 'All time' : new Date(selectedDate).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="orders" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="orders">
            <ShoppingBag className="h-4 w-4 mr-2" />
            Orders
          </TabsTrigger>
          <TabsTrigger value="menu">
            <ChefHat className="h-4 w-4 mr-2" />
            Menu
          </TabsTrigger>
          <TabsTrigger value="customers">
            <Users className="h-4 w-4 mr-2" />
            Customers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">
              Order Management {!showAllTimeStats && `- ${new Date(selectedDate).toLocaleDateString()}`}
            </h3>
          </div>

          {ordersToShow.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                No orders found for the selected period.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {ordersToShow.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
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
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Menu Management</h3>
            <div className="flex space-x-4">
              <Button 
                variant="outline"
                onClick={() => {
                  const allAvailable = menu.every(item => item.availableToday);
                  setMenu(menu.map(item => ({ ...item, availableToday: !allAvailable })));
                  toast.success(allAvailable ? 'All items disabled for today' : 'All items enabled for today');
                }}
              >
                <CalendarDays className="h-4 w-4 mr-2" />
                Toggle All Today
              </Button>
              <MenuItemDialog onSave={handleSaveMenuItem} />
            </div>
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
                  <div className="flex justify-between items-start">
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
                  <div className="flex justify-between items-center">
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

        <TabsContent value="customers" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Customer Management</h3>
          </div>

          <Card>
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
                    <TableCell className="text-orange-600">GH₵{customer.totalSpent.toFixed(2)}</TableCell>
                    <TableCell>{new Date(customer.lastOrder).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}