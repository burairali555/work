import { useGetCourse, useUpdateCourse, useListSections, getGetCourseQueryKey, getListSectionsQueryKey } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Save, Plus } from "lucide-react";
import { useEffect } from "react";

const courseSchema = z.object({
  title: z.string().min(3),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  price: z.coerce.number().min(0),
  isFree: z.boolean().default(false),
  isPublished: z.boolean().default(false),
});

export default function EditCourse() {
  const { id } = useParams<{ id: string }>();
  const courseId = parseInt(id || "0");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: course, isLoading } = useGetCourse(courseId, {
    query: { enabled: !!courseId, queryKey: getGetCourseQueryKey(courseId) }
  });

  const { data: sections } = useListSections(courseId, {
    query: { enabled: !!courseId, queryKey: getListSectionsQueryKey(courseId) }
  });

  const updateMutation = useUpdateCourse();

  const form = useForm<z.infer<typeof courseSchema>>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      description: "",
      thumbnailUrl: "",
      price: 0,
      isFree: false,
      isPublished: false,
    },
  });

  useEffect(() => {
    if (course) {
      form.reset({
        title: course.title,
        subtitle: course.subtitle || "",
        description: course.description || "",
        thumbnailUrl: course.thumbnailUrl || "",
        price: course.price,
        isFree: course.isFree,
        isPublished: course.isPublished,
      });
    }
  }, [course, form]);

  const onSubmit = (data: z.infer<typeof courseSchema>) => {
    updateMutation.mutate(
      { id: courseId, data },
      {
        onSuccess: () => {
          toast({ title: "Course updated successfully" });
          queryClient.invalidateQueries({ queryKey: getGetCourseQueryKey(courseId) });
        },
        onError: () => {
          toast({ title: "Failed to update course", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading || !course) return <div className="p-12 text-center">Loading course...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Edit Course</h1>
          <p className="text-muted-foreground">{course.title}</p>
        </div>
        <Button onClick={form.handleSubmit(onSubmit)} disabled={updateMutation.isPending}>
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic">
          <div className="bg-card border rounded-xl p-6 max-w-3xl">
            <Form {...form}>
              <form className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Title</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subtitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subtitle</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl><Textarea className="h-32" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price ($)</FormLabel>
                        <FormControl><Input type="number" disabled={form.watch("isFree")} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isFree"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-8">
                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        <FormLabel>Free Course</FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </form>
            </Form>
          </div>
        </TabsContent>

        <TabsContent value="curriculum">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Sections & Lessons</h2>
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Section
              </Button>
            </div>
            
            <Accordion type="multiple" className="w-full max-w-3xl">
              {sections?.map((section) => (
                <AccordionItem key={section.id} value={`section-${section.id}`} className="border bg-card mb-4 rounded-lg px-2">
                  <AccordionTrigger className="hover:no-underline py-4 px-2">
                    <span className="font-semibold text-base">{section.title}</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-2 pb-4 space-y-2">
                    {section.lessons?.map((lesson) => (
                      <div key={lesson.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                        <span className="font-medium">{lesson.title}</span>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">Edit</Button>
                        </div>
                      </div>
                    ))}
                    <Button variant="ghost" size="sm" className="w-full mt-2 border border-dashed">
                      <Plus className="w-4 h-4 mr-2" /> Add Lesson
                    </Button>
                  </AccordionContent>
                </AccordionItem>
              ))}
              {(!sections || sections.length === 0) && (
                <div className="text-center p-8 border border-dashed rounded-lg text-muted-foreground">
                  No sections yet. Add one to get started.
                </div>
              )}
            </Accordion>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
