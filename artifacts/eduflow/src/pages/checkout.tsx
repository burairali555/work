import { useGetCourse, useCreateOrder, useValidateCoupon, getGetCourseQueryKey } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { useUser } from "@/lib/auth-context";
import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, CreditCard } from "lucide-react";

export default function Checkout() {
  const { courseId: cId } = useParams<{ courseId: string }>();
  const courseId = parseInt(cId || "0");
  const { userId } = useUser();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [couponCode, setCouponCode] = useState("");
  const [validatedDiscount, setValidatedDiscount] = useState<{ type: string, value: number } | null>(null);

  const { data: course, isLoading } = useGetCourse(courseId, {
    query: { enabled: !!courseId, queryKey: getGetCourseQueryKey(courseId) }
  });

  const validateMutation = useValidateCoupon();
  const orderMutation = useCreateOrder();

  const handleApplyCoupon = () => {
    if (!couponCode) return;
    validateMutation.mutate(
      { data: { code: couponCode, courseId } },
      {
        onSuccess: (res) => {
          if (res.valid) {
            setValidatedDiscount({ type: res.discountType, value: res.discountValue });
            toast({ title: "Coupon applied successfully" });
          } else {
            toast({ title: res.message || "Invalid coupon", variant: "destructive" });
          }
        }
      }
    );
  };

  const handlePlaceOrder = () => {
    orderMutation.mutate(
      { data: { userId, courseId, paymentMethod, couponCode: validatedDiscount ? couponCode : undefined } },
      {
        onSuccess: () => {
          toast({ title: "Order placed successfully!" });
          setLocation("/student");
        },
        onError: () => {
          toast({ title: "Payment failed", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading || !course) return <div className="p-12 text-center">Loading checkout...</div>;

  let finalPrice = course.price;
  if (validatedDiscount) {
    if (validatedDiscount.type === "percentage") {
      finalPrice = finalPrice * (1 - validatedDiscount.value / 100);
    } else {
      finalPrice = Math.max(0, finalPrice - validatedDiscount.value);
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                <div className="flex items-center space-x-3 border p-4 rounded-lg">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer flex-1">
                    <CreditCard className="w-5 h-5 text-muted-foreground" />
                    <span>Credit / Debit Card</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 border p-4 rounded-lg">
                  <RadioGroupItem value="paypal" id="paypal" />
                  <Label htmlFor="paypal" className="flex items-center gap-2 cursor-pointer flex-1">
                    <span className="font-bold text-blue-600">PayPal</span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-4">
                <div className="w-24 h-16 bg-muted rounded overflow-hidden shrink-0">
                  {course.thumbnailUrl && <img src={course.thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />}
                </div>
                <div>
                  <div className="font-medium line-clamp-2 text-sm">{course.title}</div>
                  <div className="text-muted-foreground text-xs">{course.instructorName}</div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Original Price:</span>
                  <span>${course.price.toFixed(2)}</span>
                </div>
                {validatedDiscount && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>Discount:</span>
                    <span>
                      -{validatedDiscount.type === 'percentage' 
                        ? `${validatedDiscount.value}%` 
                        : `$${validatedDiscount.value.toFixed(2)}`}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg pt-4 border-t">
                  <span>Total:</span>
                  <span>${finalPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="coupon">Coupon Code</Label>
                <div className="flex gap-2">
                  <Input 
                    id="coupon" 
                    placeholder="Enter code" 
                    value={couponCode} 
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <Button variant="outline" onClick={handleApplyCoupon} disabled={!couponCode || validateMutation.isPending}>
                    Apply
                  </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-4">
              <Button 
                className="w-full h-12 text-base" 
                onClick={handlePlaceOrder}
                disabled={orderMutation.isPending}
              >
                {orderMutation.isPending ? "Processing..." : `Complete Payment`}
              </Button>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="w-4 h-4" />
                <span>Secure encrypted payment</span>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
