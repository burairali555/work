import { useListCourses, usePublishCourse, getListCoursesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminCourses() {
  const { data: response, isLoading } = useListCourses({});
  const publishMutation = usePublishCourse();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleTogglePublish = (id: number, isPublished: boolean) => {
    publishMutation.mutate(
      { id, data: { isPublished: !isPublished } },
      {
        onSuccess: () => {
          toast({ title: `Course ${!isPublished ? 'published' : 'unpublished'}` });
          queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        }
      }
    );
  };

  if (isLoading) return <div className="p-12 text-center">Loading courses...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Course Management</h1>
      
      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Course</TableHead>
              <TableHead>Instructor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {response?.courses.map((course) => (
              <TableRow key={course.id}>
                <TableCell>
                  <div className="font-medium">{course.title}</div>
                  <div className="text-sm text-muted-foreground">{course.categoryName}</div>
                </TableCell>
                <TableCell>{course.instructorName}</TableCell>
                <TableCell>
                  {course.isPublished ? (
                    <Badge variant="default" className="bg-green-500">Published</Badge>
                  ) : (
                    <Badge variant="secondary">Draft</Badge>
                  )}
                </TableCell>
                <TableCell>{course.isFree ? "Free" : `$${course.price?.toFixed(2)}`}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant={course.isPublished ? "destructive" : "default"} 
                    size="sm"
                    onClick={() => handleTogglePublish(course.id, course.isPublished)}
                  >
                    {course.isPublished ? <X className="w-4 h-4 mr-1" /> : <Check className="w-4 h-4 mr-1" />}
                    {course.isPublished ? "Unpublish" : "Publish"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {(!response?.courses || response.courses.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No courses found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
