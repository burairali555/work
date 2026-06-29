import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/components/theme-provider";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import CourseCatalog from "@/pages/courses/catalog";
import CourseDetail from "@/pages/courses/detail";
import LessonPlayer from "@/pages/learn/player";

import StudentDashboard from "@/pages/student/dashboard";
import Certificates from "@/pages/student/certificates";
import Orders from "@/pages/student/orders";
import Wishlist from "@/pages/student/wishlist";

import InstructorDashboard from "@/pages/instructor/dashboard";
import CreateCourse from "@/pages/instructor/courses/new";
import EditCourse from "@/pages/instructor/courses/edit";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminCourses from "@/pages/admin/courses";
import AdminUsers from "@/pages/admin/users";
import AdminCoupons from "@/pages/admin/coupons";

import Checkout from "@/pages/checkout";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        
        <Route path="/courses" component={CourseCatalog} />
        <Route path="/courses/:id" component={CourseDetail} />
        
        <Route path="/learn/:enrollmentId/lesson/:lessonId" component={LessonPlayer} />
        
        <Route path="/student" component={StudentDashboard} />
        <Route path="/certificates" component={Certificates} />
        <Route path="/orders" component={Orders} />
        <Route path="/wishlist" component={Wishlist} />
        
        <Route path="/instructor" component={InstructorDashboard} />
        <Route path="/instructor/courses/new" component={CreateCourse} />
        <Route path="/instructor/courses/:id/edit" component={EditCourse} />
        
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/courses" component={AdminCourses} />
        <Route path="/admin/users" component={AdminUsers} />
        <Route path="/admin/coupons" component={AdminCoupons} />
        
        <Route path="/checkout/:courseId" component={Checkout} />
        
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="eduflow-theme">
        <TooltipProvider>
          <UserProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </UserProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
