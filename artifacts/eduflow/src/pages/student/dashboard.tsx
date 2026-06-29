import { useGetStudentDashboard, getGetStudentDashboardQueryKey } from "@workspace/api-client-react";
import { useUser } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Award, Clock } from "lucide-react";
import { Link } from "wouter";

export default function StudentDashboard() {
  const { userId } = useUser();
  const { data: dashboard, isLoading } = useGetStudentDashboard(
    { userId }, 
    { query: { enabled: !!userId, queryKey: getGetStudentDashboardQueryKey({ userId }) } }
  );

  if (isLoading) return <div className="p-12 text-center">Loading dashboard...</div>;
  if (!dashboard) return <div className="p-12 text-center text-muted-foreground">Dashboard data unavailable</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">My Learning</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.inProgressCourses}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.completedCourses}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.totalCertificates}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Enrollments */}
      <h2 className="text-2xl font-bold mb-6">Recent Courses</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {dashboard.recentEnrollments?.map((enrollment) => (
          <Card key={enrollment.id} className="overflow-hidden flex flex-col">
            <div className="aspect-video bg-muted relative">
              {enrollment.courseThumbnail && (
                <img src={enrollment.courseThumbnail} alt={enrollment.courseTitle} className="w-full h-full object-cover" />
              )}
            </div>
            <CardContent className="p-4 flex-1">
              <h3 className="font-semibold mb-2 line-clamp-2">{enrollment.courseTitle}</h3>
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>{enrollment.progressPercent}% Complete</span>
              </div>
              <Progress value={enrollment.progressPercent} className="h-2" />
            </CardContent>
            <div className="p-4 pt-0 mt-auto">
              <Link href={`/learn/${enrollment.id}/lesson/1`}>
                <button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 py-2 rounded-md font-medium text-sm transition-colors">
                  Continue Learning
                </button>
              </Link>
            </div>
          </Card>
        ))}
        {(!dashboard.recentEnrollments || dashboard.recentEnrollments.length === 0) && (
          <div className="col-span-full py-12 text-center border border-dashed rounded-lg text-muted-foreground">
            You haven't enrolled in any courses yet.
          </div>
        )}
      </div>
    </div>
  );
}
