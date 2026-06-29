import { Link } from "wouter";
import { Star } from "lucide-react";
import { Course } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function StarRating({ rating, count }: { rating: number; count?: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center text-secondary">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${star <= Math.round(rating) ? "fill-current" : "text-muted stroke-current"}`}
          />
        ))}
      </div>
      <span className="text-sm font-medium ml-1">{rating.toFixed(1)}</span>
      {count !== undefined && <span className="text-sm text-muted-foreground ml-1">({count})</span>}
    </div>
  );
}

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.id}`}>
      <Card className="overflow-hidden hover-elevate transition-all duration-300 h-full flex flex-col group cursor-pointer border-border/50">
        <div className="relative aspect-video overflow-hidden bg-muted">
          {course.thumbnailUrl ? (
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary">
              No thumbnail
            </div>
          )}
          <div className="absolute top-2 left-2 flex flex-col gap-2">
            {course.isFeatured && <Badge variant="secondary">Featured</Badge>}
            <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">{course.level}</Badge>
          </div>
        </div>
        <CardContent className="p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-primary">{course.categoryName}</span>
          </div>
          <h3 className="font-semibold text-lg leading-tight mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {course.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
            {course.subtitle || course.description}
          </p>
          <div className="flex items-center gap-2 mt-auto">
            {course.instructorAvatar ? (
              <img src={course.instructorAvatar} alt={course.instructorName} className="w-6 h-6 rounded-full" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                {course.instructorName?.charAt(0) || 'I'}
              </div>
            )}
            <span className="text-sm text-muted-foreground">{course.instructorName}</span>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex items-center justify-between border-t border-border/50 pt-4 mt-auto">
          <StarRating rating={course.averageRating || 0} count={course.enrollmentCount} />
          <div className="font-semibold">
            {course.isFree ? (
              <span className="text-secondary">Free</span>
            ) : (
              <span>${course.price?.toFixed(2)}</span>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
