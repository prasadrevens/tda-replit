import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Clock, MapPin, Users, DollarSign, ArrowLeft } from "lucide-react";
import { buildUrl } from "@shared/routes";
import type { ClassResponse } from "@shared/routes";

export default function ClassDetail() {
  const { slug } = useParams<{ slug: string }>();

  const { data: classData, isLoading, error } = useQuery<ClassResponse>({
    queryKey: ["/api/classes/slug", slug],
    queryFn: async () => {
      const res = await fetch(buildUrl("/api/classes/slug/:slug", { slug: slug || "" }));
      if (!res.ok) throw new Error("Class not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  if (isLoading) {
    return (
      <div className="py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/4 mb-8" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (error || !classData) {
    return (
      <div className="py-12 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-2xl font-bold mb-4">Class Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The class you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/classes">
            <Button data-testid="button-back-to-classes">Back to Classes</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 md:py-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/classes">
          <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Classes
          </Button>
        </Link>

        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-class-title">
              {classData.title}
            </h1>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary">{classData.category}</Badge>
              <Badge variant="outline">{classData.level}</Badge>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-primary" data-testid="text-class-price">
              {formatPrice(classData.priceCents)}
            </div>
            <span className="text-sm text-muted-foreground">per session</span>
          </div>
        </div>

        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Schedule</h3>
                    <p className="text-muted-foreground">{classData.scheduleText}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Location</h3>
                    <p className="text-muted-foreground">{classData.locationText}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                {classData.ageMin !== null && (
                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-medium">Age Group</h3>
                      <p className="text-muted-foreground">
                        Ages {classData.ageMin}
                        {classData.ageMax ? ` to ${classData.ageMax}` : "+"}
                      </p>
                    </div>
                  </div>
                )}
                {classData.capacity && (
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-medium">Class Size</h3>
                      <p className="text-muted-foreground">
                        Maximum {classData.capacity} students
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="prose prose-lg max-w-none dark:prose-invert mb-8">
          <h2>About This Class</h2>
          <p>{classData.description}</p>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg">Ready to join?</h3>
                <p className="text-muted-foreground">
                  Secure your spot in this class today!
                </p>
              </div>
              <Link href={`/enroll/${classData.id}`}>
                <Button size="lg" data-testid="button-enroll-class">
                  Enroll Now - {formatPrice(classData.priceCents)}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
