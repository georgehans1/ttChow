"use client";
import { useEffect, useState } from "react";
import { useAuth, Header } from "@/App";
import { db } from "@/lib/firebase";
import { collection, getDocs, limit, orderBy, query, startAfter, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle, Clock, Package } from "lucide-react";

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

interface OrderDoc {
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

function getStatusColor(status: string) {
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
}

function getStatusIcon(status: string) {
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
}

export default function OrdersPage() {
  const { user, isLoading } = useAuth();
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<any>(null);

  const pageSize = 20;

  const loadOrders = async (reset = false) => {
    if (!user?.id) return;
    setLoading(true);
    try {
      // Build role-aware base query
      const baseFilters = () => {
        if (user.role === 'vendor') {
          if (!user.vendorId) return null;
          return [where("vendorId", "==", user.vendorId)];
        }
        // default to customer view
        return [where("customerId", "==", user.id)];
      };

      const filters = baseFilters();
      if (!filters) {
        setOrders([]);
        setHasMore(false);
        setCursor(null);
        return;
      }

      const baseQ = query(
        collection(db, "orders"),
        ...filters,
        orderBy("orderDate", "desc"),
        limit(pageSize)
      );
      const q = !reset && cursor ? query(baseQ, startAfter(cursor)) : baseQ;
      const snap = await getDocs(q);
      const docs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as OrderDoc[];
      if (reset) {
        setOrders(docs);
      } else {
        setOrders((prev) => [...prev, ...docs]);
      }
      setCursor(snap.docs[snap.docs.length - 1] || null);
      setHasMore(snap.docs.length === pageSize);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setOrders([]);
    setCursor(null);
    setHasMore(true);
    if (user?.id) loadOrders(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role, (user as any)?.vendorId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="h-[60vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{user?.role === 'vendor' ? 'Vendor Orders' : 'My Orders'}</h1>
            <p className="text-gray-600">{user?.role === 'vendor' ? 'Orders for your vendor account' : 'Your complete order history'}</p>
          </div>
          <Link href="/">
            <Button variant="outline">Back</Button>
          </Link>
        </div>

        {orders.length === 0 && !loading ? (
          <Card>
            <CardContent className="py-10 text-center text-gray-500">
              {user?.role === 'vendor' ? 'No orders for this vendor yet.' : "You haven't placed any orders yet."}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                      <CardDescription>
                        {order.vendorName} • {new Date(order.orderDate).toLocaleString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(order.status)}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1 capitalize">{order.status}</span>
                      </Badge>
                      {order.estimatedTime && order.status !== "completed" && (
                        <Badge variant="outline">{order.estimatedTime}</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <div>
                          <span className="font-medium">{item.menuItem.name}</span>
                          <span className="text-gray-500"> × {item.quantity}</span>
                          {item.notes && (
                            <p className="text-xs text-gray-500">Note: {item.notes}</p>
                          )}
                        </div>
                        <span>
                          GH₵{(() => {
                            const tier = item.menuItem.priceTiers.find((t) => t.name === item.options.priceTier) || item.menuItem.priceTiers[0];
                            let total = tier.price * item.quantity;
                            if (item.options?.extras?.length && item.menuItem.options?.extras) {
                              item.options.extras.forEach((ex: string) => {
                                const extra = item.menuItem.options!.extras!.find((e) => e.name === ex);
                                if (extra) total += extra.price * item.quantity;
                              });
                            }
                            return total.toFixed(2);
                          })()}
                        </span>
                      </div>) )}
                  <div className="border-t pt-2 flex justify-between items-center font-semibold">
                    <span>Total:</span>
                    <span className="text-orange-600">GH₵{order.total.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            ))}

            {hasMore && (
              <div className="flex justify-center">
                <Button onClick={() => loadOrders(false)} disabled={loading}>
                  {loading ? "Loading..." : "Load more"}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 