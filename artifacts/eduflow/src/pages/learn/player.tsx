import { useGetLesson, useGetCourse, useListSections, useCompleteLesson, useGetEnrollmentProgress } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronLeft, ChevronRight, Menu, X } from "lucide-react";
import { useState } from "react";

export default function LessonPlayer() {
  const { enrollmentId, lessonId } = useParams<{ enrollmentId: string, lessonId: string }>();
  const eId = parseInt(enrollmentId || "0");
  const lId = parseInt(lessonId || "0");
  const [, setLocation] = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { data: lesson, isLoading: lessonLoading } = useGetLesson(lId, { query: { enabled: !!lId }});
  
  // We'd typically get the courseId from the lesson, but for this simple version we'll just mock it or assume it
  // A robust implementation would need to look up the enrollment to get the courseId, or the lesson returns section -> courseId
  
  const completeMutation = useCompleteLesson();

  const handleComplete = () => {
    completeMutation.mutate({
      id: lId,
      data: { enrollmentId: eId }
    });
  };

  if (lessonLoading) return <div className="p-12 text-center">Loading lesson...</div>;
  if (!lesson) return <div className="p-12 text-center text-destructive">Lesson not found</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Player Header */}
      <div className="h-14 border-b flex items-center justify-between px-4 bg-background shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
          <div className="font-semibold truncate max-w-[300px] md:max-w-md">{lesson.title}</div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex" onClick={handleComplete}>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Mark Complete
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-slate-950 text-slate-50">
          {/* Video Player */}
          <div className="w-full aspect-video bg-black flex items-center justify-center">
            {lesson.videoUrl ? (
              <iframe 
                src={lesson.videoUrl} 
                className="w-full h-full"
                allowFullScreen
                title={lesson.title}
              />
            ) : (
              <div className="text-slate-500">Video not available</div>
            )}
          </div>

          <div className="p-6 md:p-8 max-w-4xl mx-auto w-full">
            <h1 className="text-2xl font-bold mb-4">{lesson.title}</h1>
            {lesson.description && (
              <div className="prose prose-invert max-w-none text-slate-300">
                {lesson.description}
              </div>
            )}
            
            <div className="mt-12 flex items-center justify-between border-t border-slate-800 pt-6">
              <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                <ChevronLeft className="w-4 h-4 mr-2" /> Previous
              </Button>
              <Button onClick={handleComplete}>
                Next <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar Curriculum */}
        {sidebarOpen && (
          <div className="w-80 border-l bg-card shrink-0 flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Course Content</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 text-sm text-muted-foreground text-center">
              Curriculum sidebar coming soon...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
