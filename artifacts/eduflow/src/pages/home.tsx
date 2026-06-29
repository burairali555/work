import { useGetFeaturedCourses } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CourseCard } from "@/components/course-card";
import { ArrowRight, BookOpen, GraduationCap, Users } from "lucide-react";

export default function Home() {
  const { data: featuredCourses, isLoading } = useGetFeaturedCourses();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-primary text-primary-foreground py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 max-w-4xl">
            Master your craft with <span className="text-secondary">structured clarity</span>
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mb-10">
            A premium learning experience for ambitious professionals. Go beyond surface-level tutorials with deep, focused curriculums.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/courses">
              <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 text-base h-14 px-8">
                Explore Courses <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/instructor">
              <Button size="lg" variant="outline" className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 text-base h-14 px-8">
                Become an Instructor
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-background border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="p-4">
              <BookOpen className="w-8 h-8 mx-auto text-primary mb-3" />
              <div className="text-3xl font-bold mb-1">500+</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Premium Courses</div>
            </div>
            <div className="p-4">
              <Users className="w-8 h-8 mx-auto text-primary mb-3" />
              <div className="text-3xl font-bold mb-1">100k+</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Ambitious Learners</div>
            </div>
            <div className="p-4">
              <GraduationCap className="w-8 h-8 mx-auto text-primary mb-3" />
              <div className="text-3xl font-bold mb-1">98%</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Completion Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-4">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight mb-4">Featured Courses</h2>
              <p className="text-muted-foreground">Hand-picked curriculums designed by industry experts to accelerate your career.</p>
            </div>
            <Link href="/courses">
              <Button variant="ghost" className="text-primary hover:text-primary/80 hover:bg-primary/10">
                View all courses <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-[380px] bg-muted animate-pulse rounded-xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredCourses?.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
              {(!featuredCourses || featuredCourses.length === 0) && (
                <div className="col-span-full text-center py-12 text-muted-foreground bg-background rounded-xl border border-dashed">
                  No featured courses available at the moment.
                </div>
              )}
            </div>
          )}
        </div>
      </section>
      
      {/* Value Prop */}
      <section className="py-24 bg-background border-t border-border">
        <div className="container mx-auto px-4 max-w-5xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">Why learn with EduFlow?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-16 text-left">
            <div>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <div className="w-6 h-6 border-2 border-primary rounded-full"></div>
              </div>
              <h3 className="text-xl font-semibold mb-3">Structured Clarity</h3>
              <p className="text-muted-foreground leading-relaxed">No more piecing together random tutorials. Follow structured paths designed for comprehensive understanding.</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <div className="w-6 h-6 bg-primary rounded-sm"></div>
              </div>
              <h3 className="text-xl font-semibold mb-3">Expert Instructors</h3>
              <p className="text-muted-foreground leading-relaxed">Learn directly from practitioners who build real products and solve real problems every day.</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <div className="w-6 h-6 border-t-2 border-r-2 border-primary transform rotate-45"></div>
              </div>
              <h3 className="text-xl font-semibold mb-3">Respect for Time</h3>
              <p className="text-muted-foreground leading-relaxed">Dense, high-signal content. We respect your time and intelligence by cutting out the fluff.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
