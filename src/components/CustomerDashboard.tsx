"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Alert, AlertDescription } from "./ui/alert";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import {
  ShoppingCart,
  Clock,
  CheckCircle,
  Package,
  Search,
  Plus,
  Minus,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth, mockVendors, type Vendor } from "../App";

// Mock data with Ghana Cedi prices and images
interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceTiers: {
    name: string;
    price: number;
    description?: string;
  }[];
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
  items: {
    menuItem: MenuItem;
    quantity: number;
    options: Record<string, any>;
    notes?: string;
  }[];
  total: number;
  status: "pending" | "preparing" | "completed";
  orderDate: string;
  estimatedTime?: string;
  vendorId: string;
  vendorName: string;
}

const mockMenu: MenuItem[] = [
  {
    id: "1",
    name: "Jollof Rice",
    description:
      "Aromatic rice cooked in rich tomato sauce with spices, served with choice of protein",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Standard portion with chicken",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Larger portion with premium meat and extra sides",
      },
    ],
    category: "Rice Dishes",
    image:
      "https://images.unsplash.com/photo-1665332195309-9d75071138f0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqb2xsb2YlMjByaWNlJTIwd2VzdCUyMGFmcmljYW4lMjBmb29kfGVufDF8fHx8MTc1NjQ5NDEyOHww&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      spiceLevel: ["Mild", "Medium", "Hot"],
      extras: [
        { name: "Boiled Egg", price: 3.0 },
        { name: "Fried Plantain", price: 5.0 },
        { name: "Coleslaw", price: 4.0 },
      ],
    },
  },
  {
    id: "2",
    name: "Banku with Tilapia",
    description:
      "Traditional fermented corn and cassava dough with grilled tilapia and pepper sauce",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Single fish with banku and pepper",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Double fish with extra banku and okro stew",
      },
    ],
    category: "Traditional Staples",
    image:
      "https://images.unsplash.com/photo-1642741580389-87dd75d913f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYW5rdSUyMHRpbGFwaWElMjBnaGFuYSUyMGZpc2h8ZW58MXx8fHwxNzU2NDk0MTMyfDA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      spiceLevel: ["Mild", "Medium", "Hot", "Extra Hot"],
      extras: [
        { name: "Extra Fish", price: 15.0 },
        { name: "Okro Stew", price: 8.0 },
      ],
    },
  },
  {
    id: "3",
    name: "Fufu with Light Soup",
    description:
      "Traditional pounded yam and cassava with aromatic light soup and assorted meat",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Single meat with standard fufu",
      },
      {
        name: "Premium",
        price: 50.0,
        description: "Assorted meat with larger fufu portion",
      },
    ],
    category: "Traditional Staples",
    image:
      "https://images.unsplash.com/photo-1741026079032-7cb660e44bad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmdWZ1JTIwc291cCUyMGFmcmljYW4lMjBmb29kfGVufDF8fHx8MTc1NjQ5NDEzN3ww&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Extra Meat", price: 12.0 },
        { name: "Fish", price: 10.0 },
      ],
    },
  },
  {
    id: "4",
    name: "Waakye",
    description:
      "Rice and beans cooked with millet leaves, served with stew, gari, and protein",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Standard portion with chicken and egg",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Large portion with fish, chicken, wele, and extras",
      },
    ],
    category: "Rice Dishes",
    image:
      "https://images.unsplash.com/photo-1677142707414-e6ce16085a9a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3YWFreWUlMjBnaGFuYSUyMHJpY2UlMjBiZWFuc3xlbnwxfHx8fDE3NTY0OTQxNDB8MA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Sausage", price: 6.0 },
        { name: "Extra Gari", price: 2.0 },
        { name: "Shito", price: 3.0 },
      ],
    },
  },
  {
    id: "5",
    name: "Red Red",
    description:
      "Black-eyed peas cooked in palm oil with fried plantains",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Standard beans with plantain",
      },
      {
        name: "Premium",
        price: 50.0,
        description: "Extra beans, fish, and more plantain",
      },
    ],
    category: "Bean Dishes",
    image:
      "https://images.unsplash.com/photo-1725781188275-5af87db22eb9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWQlMjByZWQlMjBiZWFucyUyMHN0ZXclMjBwbGFudGFpbiUyMGdoYW5hfGVufDF8fHx8MTc1NjQ5NDE0OXww&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Fish", price: 10.0 },
        { name: "Gari", price: 2.0 },
      ],
    },
  },
  {
    id: "6",
    name: "Kenkey with Fish",
    description:
      "Fermented corn dumpling served with grilled fish and hot pepper sauce",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "One kenkey ball with single fish",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Two kenkey balls with double fish and shrimp",
      },
    ],
    category: "Traditional Staples",
    image:
      "https://images.unsplash.com/photo-1725393325387-07f0d4951528?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxrZW5rZXklMjBmaXNoJTIwZ2hhbmElMjB0cmFkaXRpb25hbCUyMGZvb2R8ZW58MXx8fHwxNzU2NDk0MTU2fDA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      spiceLevel: ["Mild", "Medium", "Hot"],
      extras: [
        { name: "Extra Fish", price: 12.0 },
        { name: "Shrimp", price: 15.0 },
      ],
    },
  },
  {
    id: "7",
    name: "Omo Tuo with Groundnut Soup",
    description:
      "Rice balls served with rich groundnut soup and assorted meat",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description:
          "Rice balls with chicken in groundnut soup",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Extra rice balls with assorted meat and fish",
      },
    ],
    category: "Soup Dishes",
    image:
      "https://images.unsplash.com/photo-1591100497919-d3f8bab8ffab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbW8lMjB0dW8lMjByaWNlJTIwYmFsbHMlMjBnaGFuYXxlbnwxfHx8fDE3NTY0OTQ0NjB8MA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Extra Meat", price: 12.0 },
        { name: "Fish", price: 10.0 },
        { name: "Extra Rice Balls", price: 6.0 },
      ],
    },
  },
  {
    id: "8",
    name: "Palava Sauce with Rice",
    description:
      "Spinach stew with dried fish, served with jasmine rice",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Standard portion with rice and fish",
      },
      {
        name: "Premium",
        price: 50.0,
        description: "Large portion with extra fish and meat",
      },
    ],
    category: "Soup Dishes",
    image:
      "https://images.unsplash.com/photo-1708782344137-21c48d98dfcc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWxhdmElMjBzYXVjZSUyMGdoYW5hJTIwc3BpbmFjaCUyMHN0ZXd8ZW58MXx8fHwxNzU2NDk0NDY3fDA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Extra Fish", price: 12.0 },
        { name: "Meat", price: 15.0 },
      ],
    },
  },
  {
    id: "9",
    name: "Okro Stew with Banku",
    description:
      "Traditional okra stew with tomatoes and fish, served with banku",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Standard okro stew with banku",
      },
      {
        name: "Premium",
        price: 50.0,
        description: "Extra stew with assorted seafood",
      },
    ],
    category: "Soup Dishes",
    image:
      "https://images.unsplash.com/photo-1650815232474-12d5b9375d63?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxva3JvJTIwc3RldyUyMGdoYW5hJTIwYWZyaWNhbiUyMGZvb2R8ZW58MXx8fHwxNzU2NDk0NDcwfDA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: false,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Crab", price: 20.0 },
        { name: "Extra Fish", price: 12.0 },
      ],
    },
  },
  {
    id: "10",
    name: "Kontomire Stew with Ampesi",
    description:
      "Taro leaves stew with dried fish served with boiled yam and plantain",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Standard stew with boiled yam",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Extra stew with yam, plantain, and cassava",
      },
    ],
    category: "Soup Dishes",
    image:
      "https://images.unsplash.com/photo-1741026079488-f22297dc3036?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxrb250b21pcmUlMjBzdGV3JTIwZ2hhbmElMjB0YXJvJTIwbGVhdmVzfGVufDF8fHx8MTc1NjQ5NDQ3NXww&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Extra Fish", price: 10.0 },
        { name: "Boiled Egg", price: 3.0 },
      ],
    },
  },
  {
    id: "11",
    name: "Plain Rice with Stew",
    description:
      "Jasmine rice served with rich tomato stew and your choice of protein",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Rice with chicken stew",
      },
      {
        name: "Premium",
        price: 50.0,
        description: "Large portion with beef and extra stew",
      },
    ],
    category: "Rice Dishes",
    image:
      "https://images.unsplash.com/photo-1640542509430-f529fdfce835?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbGFpbiUyMHJpY2UlMjBnaGFuYSUyMHN0ZXclMjBjaGlja2VufGVufDF8fHx8MTc1NjQ5NDQ3OXww&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Beef", price: 18.0 },
        { name: "Fried Plantain", price: 5.0 },
        { name: "Boiled Egg", price: 3.0 },
      ],
    },
  },
  {
    id: "12",
    name: "Tuo Zaafi with Ayoyo Soup",
    description:
      "Northern Ghana millet balls with leafy vegetable soup",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description: "Tuo zaafi with meat soup",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Extra tuo zaafi with assorted meat and fish",
      },
    ],
    category: "Traditional Staples",
    image:
      "https://images.unsplash.com/photo-1584789900011-0c3d178c58f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0dW8lMjB6YWFmaSUyMG1pbGxldCUyMHBvcnJpZGdlJTIwZ2hhbmF8ZW58MXx8fHwxNzU2NDk0NDg2fDA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: true,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Guinea Fowl", price: 25.0 },
        { name: "Dried Fish", price: 8.0 },
      ],
    },
  },
  {
    id: "13",
    name: "Konkonte with Palm Nut Soup",
    description:
      "Cassava flour swallow with rich palm nut soup and meat",
    priceTiers: [
      {
        name: "Regular",
        price: 40.0,
        description:
          "Standard konkonte with chicken palm nut soup",
      },
      {
        name: "Premium",
        price: 50.0,
        description:
          "Large portion with crab and assorted meat",
      },
    ],
    category: "Traditional Staples",
    image:
      "https://images.unsplash.com/photo-1606964574834-a1d7040eb561?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxrb25rb250ZSUyMGNhc3NhdmElMjBmbG91ciUyMGdoYW5hJTIwbWVhbHxlbnwxfHx8fDE3NTY0OTQ0OTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
    available: true,
    availableToday: false,
    vendorId: "vendor-1",
    options: {
      extras: [
        { name: "Crab", price: 20.0 },
        { name: "Smoked Fish", price: 12.0 },
      ],
    },
  },
];

const mockOrders: Order[] = [
  {
    id: "ORD-001",
    items: [
      {
        menuItem: mockMenu[0],
        quantity: 1,
        options: {
          priceTier: "Premium",
          spiceLevel: "Hot",
          extras: ["Boiled Egg", "Fried Plantain"],
        },
        notes: "Extra spicy please",
      },
    ],
    total: 58.0,
    status: "preparing",
    orderDate: "2025-08-29T10:30:00Z",
    estimatedTime: "15 mins",
    vendorId: "vendor-1",
    vendorName: "Mama Ama Kitchen",
  },
  {
    id: "ORD-002",
    items: [
      {
        menuItem: mockMenu[1],
        quantity: 1,
        options: {
          priceTier: "Regular",
          spiceLevel: "Hot",
          extras: ["Extra Fish"],
        },
      },
    ],
    total: 55.0,
    status: "completed",
    orderDate: "2025-08-28T10:15:00Z",
    vendorId: "vendor-1",
    vendorName: "Mama Ama Kitchen",
  },
];

function OrderDialog({
  menuItem,
  onOrder,
  vendor,
}: {
  menuItem: MenuItem;
  onOrder: (orderData: any) => void;
  vendor: Vendor;
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, any>
  >({
    priceTier: menuItem.priceTiers[0].name, // Default to first tier
  });
  const [notes, setNotes] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Check if ordering is open for this vendor
  const isOrderingOpen = () => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [deadlineHour, deadlineMinute] = vendor.orderingDeadline.split(':').map(Number);
    const deadlineTime = deadlineHour * 60 + deadlineMinute;
    return currentTime < deadlineTime;
  };

  const canPlaceOrders = isOrderingOpen();

  const calculateTotal = () => {
    const selectedTier =
      menuItem.priceTiers.find(
        (tier) => tier.name === selectedOptions.priceTier,
      ) || menuItem.priceTiers[0];
    let total = selectedTier.price * quantity;

    if (selectedOptions.extras) {
      selectedOptions.extras.forEach((extraName: string) => {
        const extra = menuItem.options?.extras?.find(
          (e) => e.name === extraName,
        );
        if (extra) total += extra.price * quantity;
      });
    }

    return total;
  };

  const handleOrder = () => {
    if (!canPlaceOrders) {
      toast.error(`Orders can only be placed before ${vendor.orderingDeadline} for ${vendor.name}`);
      return;
    }

    const orderData = {
      menuItem,
      quantity,
      options: selectedOptions,
      notes: notes.trim() || undefined,
    };

    onOrder(orderData);
    setIsOpen(false);

    // Reset form
    setQuantity(1);
    setSelectedOptions({
      priceTier: menuItem.priceTiers[0].name,
    });
    setNotes("");
  };

  const canOrder =
    menuItem.available &&
    menuItem.availableToday &&
    canPlaceOrders;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button disabled={!canOrder}>
          {canOrder ? (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Add to Order
            </>
          ) : !menuItem.availableToday ? (
            "Not Available Today"
          ) : !canPlaceOrders ? (
            "Ordering Closed"
          ) : (
            "Not Available"
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{menuItem.name}</DialogTitle>
          <DialogDescription>
            {menuItem.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!canPlaceOrders && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Orders for {vendor.name} can only be placed before {vendor.orderingDeadline} daily.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label>Price Option</Label>
            <div className="space-y-2">
              {menuItem.priceTiers.map((tier) => (
                <label
                  key={tier.name}
                  className="flex items-start space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name="priceTier"
                    value={tier.name}
                    checked={
                      selectedOptions.priceTier === tier.name
                    }
                    onChange={(e) =>
                      setSelectedOptions({
                        ...selectedOptions,
                        priceTier: e.target.value,
                      })
                    }
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">
                        {tier.name}
                      </span>
                      <span className="text-orange-600 font-semibold">
                        GH₵{tier.price.toFixed(2)}
                      </span>
                    </div>
                    {tier.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {tier.description}
                      </p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label>Quantity</Label>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setQuantity(Math.max(1, quantity - 1))
                }
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center">
                {quantity}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {menuItem.options?.spiceLevel && (
            <div className="space-y-2">
              <Label>Spice Level</Label>
              <Select
                onValueChange={(value) =>
                  setSelectedOptions({
                    ...selectedOptions,
                    spiceLevel: value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select spice level" />
                </SelectTrigger>
                <SelectContent>
                  {menuItem.options.spiceLevel.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {menuItem.options?.size && (
            <div className="space-y-2">
              <Label>Size</Label>
              <Select
                onValueChange={(value) =>
                  setSelectedOptions({
                    ...selectedOptions,
                    size: value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  {menuItem.options.size.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {menuItem.options?.extras && (
            <div className="space-y-2">
              <Label>Extras</Label>
              <div className="space-y-2">
                {menuItem.options.extras.map((extra) => (
                  <label
                    key={extra.name}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        const currentExtras =
                          selectedOptions.extras || [];
                        if (e.target.checked) {
                          setSelectedOptions({
                            ...selectedOptions,
                            extras: [
                              ...currentExtras,
                              extra.name,
                            ],
                          });
                        } else {
                          setSelectedOptions({
                            ...selectedOptions,
                            extras: currentExtras.filter(
                              (name: string) =>
                                name !== extra.name,
                            ),
                          });
                        }
                      }}
                    />
                    <span className="text-sm">
                      {extra.name} (+GH₵{extra.price.toFixed(2)}
                      )
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Special Notes</Label>
            <Textarea
              placeholder="Any special instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span>Total:</span>
              <span className="text-lg font-semibold">
                GH₵{calculateTotal().toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
          >
            Cancel
          </Button>
          <Button onClick={handleOrder} disabled={!canOrder}>
            Add to Order - GH₵{calculateTotal().toFixed(2)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Changes made below

export function CustomerDashboard() {
  const { user } = useAuth();
  const [selectedVendor, setSelectedVendor] =
    useState<Vendor | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All");
  const [currentOrder, setCurrentOrder] = useState<any[]>([]);
  const [orders, setOrders] = useState<Order[]>(mockOrders);

  // Check if ordering is open for a specific vendor
  const isOrderingOpenForVendor = (vendor: Vendor) => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [deadlineHour, deadlineMinute] = vendor.orderingDeadline.split(':').map(Number);
    const deadlineTime = deadlineHour * 60 + deadlineMinute;
    return currentTime < deadlineTime;
  };

  // If no vendor is selected, show vendor selection
  if (!selectedVendor) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl mb-2">
            Welcome, {user?.name}!
          </h2>
          <p className="text-gray-600">
            Choose a vendor to start ordering
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockVendors
            .filter((vendor) => vendor.isActive)
            .map((vendor) => {
              const canOrderFromVendor = isOrderingOpenForVendor(vendor);
              
              return (
                <Card
                  key={vendor.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                >
                  <div className="aspect-video overflow-hidden rounded-t-lg">
                    <ImageWithFallback
                      src={
                        vendor.image ||
                        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwa2l0Y2hlbiUyMGFmcmljYW58ZW58MXx8fHwxNzU2NDk0NzU1fDA&ixlib=rb-4.1.0&q=80&w=1080"
                      }
                      alt={vendor.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">
                          {vendor.name}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {vendor.description}
                        </CardDescription>
                      </div>
                      {vendor.rating && (
                        <Badge
                          variant="secondary"
                          className="flex items-center space-x-1"
                        >
                          <span>⭐</span>
                          <span>{vendor.rating}</span>
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-gray-600">
                        📍 {vendor.location}
                      </p>
                      <p className="text-sm text-gray-600">
                        📞 {vendor.phone}
                      </p>
                      {vendor.preparationTime && (
                        <p className="text-sm text-gray-600">
                          ⏱️ {vendor.preparationTime} min prep
                          time
                        </p>
                      )}
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-orange-500" />
                        <span className="text-sm">
                          Orders close at{" "}
                          {vendor.orderingDeadline}
                        </span>
                        {canOrderFromVendor && (
                          <Badge variant="default" className="text-xs">
                            Open
                          </Badge>
                        )}
                        {!canOrderFromVendor && (
                          <Badge variant="destructive" className="text-xs">
                            Closed
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => setSelectedVendor(vendor)}
                      disabled={!canOrderFromVendor}
                    >
                      {canOrderFromVendor
                        ? "View Menu"
                        : "Ordering Closed"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </div>
    );
  }

  // Get ordering status for selected vendor
  const canPlaceOrdersForVendor = isOrderingOpenForVendor(selectedVendor);

  // Show menu for selected vendor
  const vendorMenu = mockMenu.filter(
    (item) =>
      item.vendorId === selectedVendor.id &&
      item.availableToday,
  );
  const categories = [
    "All",
    ...Array.from(
      new Set(vendorMenu.map((item) => item.category)),
    ),
  ];

  const filteredMenu = vendorMenu.filter((item) => {
    const matchesSearch =
      item.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      item.description
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" ||
      item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddToOrder = (orderData: any) => {
    if (!canPlaceOrdersForVendor) {
      toast.error(`Orders can only be placed before ${selectedVendor.orderingDeadline} for ${selectedVendor.name}`);
      return;
    }
    setCurrentOrder([
      ...currentOrder,
      { ...orderData, id: Date.now().toString() },
    ]);
    toast.success("Item added to order!");
  };

  const getItemTotal = (item: any) => {
    const selectedTier =
      item.menuItem.priceTiers.find(
        (tier: any) => tier.name === item.options.priceTier,
      ) || item.menuItem.priceTiers[0];
    let total = selectedTier.price * item.quantity;

    if (item.options.extras) {
      item.options.extras.forEach((extraName: string) => {
        const extra = item.menuItem.options?.extras?.find(
          (e: any) => e.name === extraName,
        );
        if (extra) total += extra.price * item.quantity;
      });
    }

    return total;
  };

  const handlePlaceOrder = () => {
    if (!canPlaceOrdersForVendor) {
      toast.error(`Orders can only be placed before ${selectedVendor.orderingDeadline} for ${selectedVendor.name}`);
      return;
    }

    if (currentOrder.length === 0) {
      toast.error("Your order is empty!");
      return;
    }

    const total = currentOrder.reduce(
      (sum, item) => sum + getItemTotal(item),
      0,
    );

    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      items: currentOrder,
      total,
      status: "pending",
      orderDate: new Date().toISOString(),
      estimatedTime: `${selectedVendor.preparationTime || 30} mins`,
      vendorId: selectedVendor.id,
      vendorName: selectedVendor.name,
    };

    setOrders([newOrder, ...orders]);
    setCurrentOrder([]);
    toast.success("Order placed successfully!");
  };

  const removeFromOrder = (itemId: string) => {
    setCurrentOrder(
      currentOrder.filter((item) => item.id !== itemId),
    );
    toast.info("Item removed from order");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "preparing":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "preparing":
        return <Package className="h-4 w-4" />;
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-4 mb-2">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedVendor(null);
                setCurrentOrder([]);
              }}
            >
              ← Back to Vendors
            </Button>
            <h2 className="text-2xl">{selectedVendor.name}</h2>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-orange-500" />
              <span className="text-sm text-gray-600">
                Orders close at {selectedVendor.orderingDeadline}
              </span>
              {canPlaceOrdersForVendor && (
                <Badge variant="default" className="text-xs">
                  Open
                </Badge>
              )}
              {!canPlaceOrdersForVendor && (
                <Badge variant="destructive" className="text-xs">
                  Closed
                </Badge>
              )}
            </div>
          </div>
          <p className="text-gray-600">
            {selectedVendor.description}
          </p>
        </div>
        {currentOrder.length > 0 && (
          <Badge variant="default" className="text-sm">
            {currentOrder.length} item
            {currentOrder.length > 1 ? "s" : ""} in cart
          </Badge>
        )}
      </div>

      {!canPlaceOrdersForVendor && (
        <Alert className="mb-6" variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Ordering is closed for {selectedVendor.name}. Orders can only be
            placed before {selectedVendor.orderingDeadline} daily.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="menu" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="menu">Menu</TabsTrigger>
          <TabsTrigger
            value="current-order"
            className="relative"
          >
            Current Order
            {currentOrder.length > 0 && (
              <Badge className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                {currentOrder.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="orders">My Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="menu" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {filteredMenu.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                {vendorMenu.length === 0
                  ? "No items available today from this vendor."
                  : "No items match your search."}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMenu.map((item) => (
                <Card
                  key={item.id}
                  className={
                    !item.available ? "opacity-60" : ""
                  }
                >
                  <div className="aspect-video overflow-hidden rounded-t-lg">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">
                          {item.name}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {item.description}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">
                        {item.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-lg font-semibold text-orange-600">
                          From GH₵
                          {item.priceTiers[0].price.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.priceTiers.length} price option
                          {item.priceTiers.length > 1
                            ? "s"
                            : ""}
                        </div>
                      </div>
                      <OrderDialog
                        menuItem={item}
                        onOrder={handleAddToOrder}
                        vendor={selectedVendor}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="current-order"
          className="space-y-6"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">
              Current Order
            </h3>
            {currentOrder.length > 0 && (
              <Button
                onClick={handlePlaceOrder}
                disabled={!canPlaceOrdersForVendor}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Place Order
              </Button>
            )}
          </div>

          {currentOrder.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                Your order is empty. Add items from the menu!
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {currentOrder.map((item) => (
                <Card key={item.id}>
                  <CardContent className="py-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium">
                          {item.menuItem.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity}
                        </p>
                        {Object.keys(item.options).length >
                          0 && (
                          <div className="text-sm text-gray-600 mt-1">
                            {item.options.priceTier && (
                              <p>
                                Option: {item.options.priceTier}
                              </p>
                            )}
                            {item.options.spiceLevel && (
                              <p>
                                Spice: {item.options.spiceLevel}
                              </p>
                            )}
                            {item.options.size && (
                              <p>Size: {item.options.size}</p>
                            )}
                            {item.options.extras && (
                              <p>
                                Extras:{" "}
                                {item.options.extras.join(", ")}
                              </p>
                            )}
                          </div>
                        )}
                        {item.notes && (
                          <p className="text-sm text-gray-600 mt-1">
                            Notes: {item.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">
                          GH₵{getItemTotal(item).toFixed(2)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            removeFromOrder(item.id)
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Card>
                <CardContent className="py-4">
                  <div className="flex justify-between items-center text-lg font-semibold">
                    <span>Total:</span>
                    <span className="text-orange-600">
                      GH₵
                      {currentOrder
                        .reduce(
                          (sum, item) =>
                            sum + getItemTotal(item),
                          0,
                        )
                        .toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <h3 className="text-lg font-semibold">
            Order History
          </h3>

          {orders.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                You haven't placed any orders yet.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">
                          Order #{order.id}
                        </CardTitle>
                        <CardDescription>
                          {order.vendorName} •{" "}
                          {new Date(
                            order.orderDate,
                          ).toLocaleString()}
                        </CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          className={getStatusColor(
                            order.status,
                          )}
                        >
                          {getStatusIcon(order.status)}
                          <span className="ml-1 capitalize">
                            {order.status}
                          </span>
                        </Badge>
                        {order.estimatedTime &&
                          order.status !== "completed" && (
                            <Badge variant="outline">
                              {order.estimatedTime}
                            </Badge>
                          )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center text-sm"
                        >
                          <div>
                            <span className="font-medium">
                              {item.menuItem.name}
                            </span>
                            <span className="text-gray-500">
                              {" "}
                              × {item.quantity}
                            </span>
                            {item.notes && (
                              <p className="text-xs text-gray-500">
                                Note: {item.notes}
                              </p>
                            )}
                          </div>
                          <span>
                            GH₵{getItemTotal(item).toFixed(2)}
                          </span>
                        </div>
                      ))}
                      <div className="border-t pt-2 flex justify-between items-center font-semibold">
                        <span>Total:</span>
                        <span className="text-orange-600">
                          GH₵{order.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}