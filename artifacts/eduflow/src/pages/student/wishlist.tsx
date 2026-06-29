import { useListWishlist, useRemoveFromWishlist, getListWishlistQueryKey } from "@workspace/api-client-react";
import { useUser } from "@/lib/auth-context";
import { useQueryClient } from "@tanstack/react-query";
import { CourseCard } from "@/components/course-card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// In a real app, WishlistItem would include the full Course detail or we'd fetch courses based on wishlist IDs.
// For this mockup, we'll assume the API could return joined course data, but since our types show only IDs,
// we would normally query them. We will just render placeholders or use a simplified approach.

export default function Wishlist() {
  const { userId } = useUser();
  const { data: wishlist, isLoading } = useListWishlist({ userId }, { query: { enabled: !!userId }});
  const removeMutation = useRemoveFromWishlist();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleRemove = (courseId: number) => {
    removeMutation.mutate(
      { courseId },
      {
        onSuccess: () => {
          toast({ title: "Removed from wishlist" });
          queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey({ userId }) });
        }
      }
    );
  };

  if (isLoading) return <div className="p-12 text-center">Loading wishlist...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlist?.map((item) => (
          <div key={item.id} className="relative group">
            {/* Note: In a complete implementation, we'd fetch the course details for each item. 
                Using a placeholder card here since we only have courseId */}
            <div className="border bg-card rounded-xl p-6 h-full flex flex-col">
              <div className="aspect-video bg-muted rounded-md mb-4 flex items-center justify-center">
                Course ID: {item.courseId}
              </div>
              <h3 className="font-semibold mb-2">Saved Course</h3>
              <p className="text-sm text-muted-foreground mb-4 flex-1">
                Added on {new Date(item.addedAt).toLocaleDateString()}
              </p>
              <Button 
                variant="destructive" 
                className="w-full"
                onClick={() => handleRemove(item.courseId)}
                disabled={removeMutation.isPending}
              >
                <Trash2 className="w-4 h-4 mr-2" /> Remove
              </Button>
            </div>
          </div>
        ))}

        {(!wishlist || wishlist.length === 0) && (
          <div className="col-span-full py-24 text-center border border-dashed rounded-xl bg-card">
            <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground">Save courses you're interested in for later.</p>
          </div>
        )}
      </div>
    </div>
  );
}
