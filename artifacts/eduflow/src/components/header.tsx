import { Link, useLocation } from "wouter";
import { BookOpen, GraduationCap, LayoutDashboard, LogOut, Settings, ShoppingCart, Moon, Sun } from "lucide-react";
import { useUser } from "@/lib/auth-context";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Header() {
  const { role, setRole, userId, setUserId } = useUser();
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();

  const handleRoleChange = (newRole: 'student' | 'instructor' | 'admin') => {
    setRole(newRole);
    setUserId(newRole === 'student' ? 1 : newRole === 'instructor' ? 2 : 3);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight">
            <BookOpen className="h-6 w-6" />
            <span>EduFlow</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/courses" className={`transition-colors hover:text-primary ${location.startsWith('/courses') ? 'text-primary' : 'text-muted-foreground'}`}>
              Browse Courses
            </Link>
            {role === 'student' && (
              <Link href="/student" className={`transition-colors hover:text-primary ${location.startsWith('/student') ? 'text-primary' : 'text-muted-foreground'}`}>
                My Learning
              </Link>
            )}
            {role === 'instructor' && (
              <Link href="/instructor" className={`transition-colors hover:text-primary ${location.startsWith('/instructor') ? 'text-primary' : 'text-muted-foreground'}`}>
                Instructor Hub
              </Link>
            )}
            {role === 'admin' && (
              <Link href="/admin" className={`transition-colors hover:text-primary ${location.startsWith('/admin') ? 'text-primary' : 'text-muted-foreground'}`}>
                Admin Portal
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-muted-foreground"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          <Button variant="ghost" size="icon" className="relative text-muted-foreground hidden sm:inline-flex">
            <ShoppingCart className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full border border-border/50">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {role.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none capitalize">{role} User</p>
                  <p className="text-xs text-muted-foreground leading-none">
                    ID: {userId}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs text-muted-foreground">Switch Role (Test)</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleRoleChange('student')} className={role === 'student' ? 'bg-accent' : ''}>
                <GraduationCap className="mr-2 h-4 w-4" />
                <span>Student</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleRoleChange('instructor')} className={role === 'instructor' ? 'bg-accent' : ''}>
                <BookOpen className="mr-2 h-4 w-4" />
                <span>Instructor</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleRoleChange('admin')} className={role === 'admin' ? 'bg-accent' : ''}>
                <LayoutDashboard className="mr-2 h-4 w-4" />
                <span>Admin</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {role === 'student' && (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/wishlist">
                      <span className="flex items-center cursor-pointer w-full"><BookOpen className="mr-2 h-4 w-4" /> Wishlist</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/certificates">
                      <span className="flex items-center cursor-pointer w-full"><GraduationCap className="mr-2 h-4 w-4" /> Certificates</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/orders">
                      <span className="flex items-center cursor-pointer w-full"><ShoppingCart className="mr-2 h-4 w-4" /> Orders</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              {role === 'admin' && (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/courses">
                      <span className="flex items-center cursor-pointer w-full"><BookOpen className="mr-2 h-4 w-4" /> Courses</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/users">
                      <span className="flex items-center cursor-pointer w-full"><Settings className="mr-2 h-4 w-4" /> Users</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/coupons">
                      <span className="flex items-center cursor-pointer w-full"><Settings className="mr-2 h-4 w-4" /> Coupons</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
