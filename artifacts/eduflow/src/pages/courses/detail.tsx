import { useGetCourse, useListSections, useListReviews, getGetCourseQueryKey, useCreateEnrollment } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { useUser } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/course-card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PlayCircle, CheckCircle2, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const courseId = parseInt(id || "0");
  const { userId } = useUser();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: course, isLoading } = useGetCourse(courseId, { 
    query: { enabled: !!courseId, queryKey: getGetCourseQueryKey(courseId) } 
  });
  
  const { data: sections } = useListSections(courseId, {
    query: { enabled: !!courseId }
  });

  const { data: reviews } = useListReviews(courseId, {
    query: { enabled: !!courseId }
  });

  const enrollMutation = useCreateEnrollment();

  const handleEnroll = () => {
    if (course?.price && course.price > 0) {
      setLocation(`/checkout/${courseId}`);
    } else {
      enrollMutation.mutate(
        { data: { courseId, userId } },
        {
          onSuccess: () => {
            toast({ title: "Successfully enrolled!" });
            setLocation("/student");
          },
          onError: () => {
            toast({ title: "Failed to enroll", variant: "destructive" });
          }
        }
      );
    }
  };

  if (isLoading || !course) return <div className="p-12 text-center">Loading course...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-4 text-sm">
              <span className="text-primary font-medium">{course.categoryName}</span>
              <span>•</span>
              <span className="text-muted-foreground">{course.level}</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">{course.title}</h1>
            <p className="text-lg text-muted-foreground mb-6">{course.subtitle || course.description}</p>
            
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <StarRating rating={course.averageRating} count={course.enrollmentCount} />
              <div className="flex items-center gap-2">
                {course.instructorAvatar && <img src={course.instructorAvatar} alt={course.instructorName} className="w-8 h-8 rounded-full" />}
                <span>Created by <span className="font-medium text-foreground">{course.instructorName}</span></span>
              </div>
            </div>
          </div>

          {/* About */}
          {course.description && (
            <div>
              <h2 className="text-2xl font-bold mb-4">About this course</h2>
              <div className="prose dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                {course.description}
              </div>
            </div>
          )}

          {/* Curriculum */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Curriculum</h2>
            <div className="text-sm text-muted-foreground mb-4">
              {course.totalLessons} lessons • {course.totalDuration} minutes total
            </div>
            
            <Accordion type="multiple" className="w-full">
              {sections?.map((section) => (
                <AccordionItem key={section.id} value={`section-${section.id}`} className="border bg-card mb-4 rounded-lg px-2 overflow-hidden">
                  <AccordionTrigger className="hover:no-underline py-4 px-2">
                    <div className="flex justify-between items-center w-full pr-4">
                      <span className="font-semibold text-base">{section.title}</span>
                      <span className="text-sm text-muted-foreground font-normal">
                        {section.lessons?.length || 0} lessons
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-2 pb-4">
                    <div className="flex flex-col gap-2">
                      {section.lessons?.map((lesson) => (
                        <div key={lesson.id} className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-md transition-colors">
                          <div className="flex items-center gap-3">
                            {lesson.isFree ? (
                              <PlayCircle className="w-5 h-5 text-primary" />
                            ) : (
                              <Lock className="w-5 h-5 text-muted-foreground" />
                            )}
                            <span className={lesson.isFree ? "font-medium" : "text-muted-foreground"}>
                              {lesson.title}
                            </span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {lesson.duration} min
                          </span>
                        </div>
                      ))}
                      {(!section.lessons || section.lessons.length === 0) && (
                        <div className="text-sm text-muted-foreground p-2">No lessons in this section.</div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
              {(!sections || sections.length === 0) && (
                <div className="text-center p-8 border rounded-lg text-muted-foreground">
                  Curriculum is being updated.
                </div>
              )}
            </Accordion>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-card border rounded-xl overflow-hidden shadow-sm">
            <div className="aspect-video bg-muted relative">
              {course.thumbnailUrl ? (
                <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Preview</div>
              )}
              {course.promoVideoUrl && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 group cursor-pointer hover:bg-black/50 transition-colors">
                  <PlayCircle className="w-16 h-16 text-white opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                </div>
              )}
            </div>
            
            <div className="p-6">
              <div className="text-3xl font-bold mb-6">
                {course.isFree ? "Free" : `$${course.price?.toFixed(2)}`}
              </div>
              
              <Button 
                className="w-full h-12 text-base font-semibold mb-4" 
                onClick={handleEnroll}
                disabled={enrollMutation.isPending}
              >
                {enrollMutation.isPending ? "Processing..." : course.isFree ? "Enroll Now" : "Buy Course"}
              </Button>
              
              <p className="text-xs text-center text-muted-foreground mb-6">
                Full lifetime access • Access on mobile and TV
              </p>
              
              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span>High-quality video lessons</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span>Downloadable resources</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span>Certificate of completion</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
