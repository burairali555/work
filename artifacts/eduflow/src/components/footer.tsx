import { Link } from "wouter";
import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight mb-4">
              <BookOpen className="h-6 w-6" />
              <span>EduFlow</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              A premium learning experience for ambitious professionals. Master new skills with structured clarity.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">Learn</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/courses" className="hover:text-primary transition-colors">Browse Courses</Link></li>
              <li><Link href="/categories" className="hover:text-primary transition-colors">Categories</Link></li>
              <li><Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">Teach</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/instructor" className="hover:text-primary transition-colors">Become an Instructor</Link></li>
              <li><Link href="/guidelines" className="hover:text-primary transition-colors">Instructor Guidelines</Link></li>
              <li><Link href="/support" className="hover:text-primary transition-colors">Instructor Support</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">Company</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms & Privacy</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} EduFlow. All rights reserved.
          </p>
          <div className="flex gap-4">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Twitter</a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">LinkedIn</a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">GitHub</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
