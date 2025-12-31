import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Award, GraduationCap, Heart, Star } from "lucide-react";

const highlights = [
  { icon: Award, label: "Certified BollyX Instructor" },
  { icon: Star, label: "Brand Ambassador" },
  { icon: GraduationCap, label: "Master Trainer & Mentor" },
  { icon: Heart, label: "Choreographer" },
];

export default function About() {
  return (
    <div className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-8" data-testid="text-about-title">
            Meet Your Instructor
          </h1>
          
          <Card className="mb-12">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-full md:w-1/3">
                  <img 
                    src="/trupti-instructor.png" 
                    alt="Trupti Raykar - Dance Instructor"
                    className="w-full rounded-md object-cover"
                    data-testid="img-instructor"
                  />
                </div>
                
                <div className="flex-1 space-y-4">
                  <h2 className="text-2xl md:text-3xl font-bold" data-testid="text-instructor-name">
                    Trupti Raykar
                  </h2>
                  <p className="text-muted-foreground">
                    BollyX Instructor, Choreographer & Fitness Enthusiast
                  </p>
                  
                  <div className="flex flex-wrap gap-2">
                    {highlights.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-md text-sm"
                      >
                        <item.icon className="h-4 w-4 text-primary" />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="prose prose-lg max-w-none dark:prose-invert">
            <h2>My Journey</h2>
            <p>
              Dance has been my passion since childhood. Growing up, I found joy and expression through movement, 
              which eventually led me to discover the incredible world of Bollywood dance and fitness. My journey 
              took an exciting turn when I became a certified BollyX instructor, combining my love for dance with 
              my desire to help others achieve their fitness goals.
            </p>

            <h2>About BollyX</h2>
            <p>
              BollyX is a Bollywood-inspired dance fitness program that combines dynamic choreography with the 
              latest music from around the world. It's not just a workout—it's a celebration of movement, 
              culture, and community. As a BollyX Brand Ambassador and Master Trainer, I've had the privilege 
              of spreading this joy to dancers across the region.
            </p>

            <h2>My Teaching Philosophy</h2>
            <p>
              I believe that dance should be accessible to everyone, regardless of age, background, or experience 
              level. In my classes, you'll find a supportive, judgment-free environment where you can learn, 
              grow, and most importantly, have fun! Whether you're a complete beginner or an experienced dancer, 
              there's always something new to discover.
            </p>

            <h2>What You Can Expect</h2>
            <ul>
              <li>High-energy, fun-filled classes that fly by</li>
              <li>Patient, encouraging instruction for all levels</li>
              <li>Focus on proper technique and safety</li>
              <li>A welcoming community of fellow dance enthusiasts</li>
              <li>Great music and even better vibes</li>
            </ul>

            <h2>Beyond the Studio</h2>
            <p>
              When I'm not teaching, I love choreographing for events, mentoring aspiring instructors, and 
              staying active in the BollyX community. I'm also dedicated to continuous learning, always 
              seeking new ways to bring fresh energy and inspiration to my classes.
            </p>
          </div>

          <div className="mt-12 text-center">
            <p className="text-muted-foreground mb-6">
              Ready to dance with me? Check out our class schedule and join the fun!
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/classes">
                <Button size="lg" data-testid="button-view-classes-about">View Classes</Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" data-testid="button-contact-about">Get in Touch</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
