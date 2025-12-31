import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { useState } from "react";
import type { ClassListResponse } from "@shared/routes";

const categories = ["All", "Kids", "Teens", "Adults", "BollyX"];

export default function Classes() {
  const [activeCategory, setActiveCategory] = useState("All");

  const { data: classes, isLoading } = useQuery<ClassListResponse>({
    queryKey: ["/api/classes"],
  });

  const filteredClasses = classes?.filter((c) => {
    if (activeCategory === "All") return true;
    return c.category === activeCategory;
  });

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  return (
    <div className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-classes-title">
            Our Classes
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Find the perfect class for you or your family. From tiny dancers to adults looking for a 
            fun workout, we have something for everyone.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((category) => (
            <Button
              key={category}
              variant={activeCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(category)}
              data-testid={`button-filter-${category.toLowerCase()}`}
            >
              {category}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2 mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-10 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClasses?.map((classItem) => (
              <Card key={classItem.id} className="flex flex-col" data-testid={`card-class-${classItem.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <CardTitle className="text-xl">{classItem.title}</CardTitle>
                    <Badge variant="secondary">{classItem.category}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{classItem.level}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {classItem.description}
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{classItem.scheduleText}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{classItem.locationText}</span>
                    </div>
                    {classItem.ageMin !== null && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          Ages {classItem.ageMin}
                          {classItem.ageMax ? `-${classItem.ageMax}` : "+"}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between gap-4 flex-wrap">
                  <span className="text-lg font-bold text-primary">
                    {formatPrice(classItem.priceCents)}
                  </span>
                  <div className="flex gap-2">
                    <Link href={`/classes/${classItem.slug}`}>
                      <Button variant="outline" size="sm" data-testid={`button-details-${classItem.id}`}>
                        Details
                      </Button>
                    </Link>
                    <Link href={`/enroll/${classItem.id}`}>
                      <Button size="sm" data-testid={`button-enroll-${classItem.id}`}>
                        Enroll
                      </Button>
                    </Link>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && filteredClasses?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No classes found for this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
