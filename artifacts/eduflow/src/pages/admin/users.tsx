import { useListUsers, useSuspendUser, getListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Ban, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminUsers() {
  const { data: users, isLoading } = useListUsers();
  const suspendMutation = useSuspendUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleToggleSuspend = (id: number, isSuspended: boolean) => {
    suspendMutation.mutate(
      { id, data: { isSuspended: !isSuspended } },
      {
        onSuccess: () => {
          toast({ title: `User ${!isSuspended ? 'suspended' : 'unsuspended'}` });
          queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        }
      }
    );
  };

  if (isLoading) return <div className="p-12 text-center">Loading users...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">User Management</h1>
      
      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name || "Unknown"}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell className="capitalize">{user.role}</TableCell>
                <TableCell>
                  {user.isSuspended ? (
                    <Badge variant="destructive">Suspended</Badge>
                  ) : (
                    <Badge variant="default" className="bg-green-500">Active</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant={user.isSuspended ? "outline" : "destructive"} 
                    size="sm"
                    onClick={() => handleToggleSuspend(user.id, user.isSuspended)}
                  >
                    {user.isSuspended ? <CheckCircle className="w-4 h-4 mr-1" /> : <Ban className="w-4 h-4 mr-1" />}
                    {user.isSuspended ? "Unsuspend" : "Suspend"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {(!users || users.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
