import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Music, Users, Zap } from "lucide-react";

const benefits = [
  {
    icon: Zap,
    title: "Build Strength & Flexibility",
    description: "Develop core strength, improve flexibility, and enhance your overall physical fitness through dynamic dance movements.",
  },
  {
    icon: Heart,
    title: "Cardio That Feels Like Fun",
    description: "Get your heart pumping with high-energy choreography that makes you forget you're working out.",
  },
  {
    icon: Users,
    title: "Supportive Community",
    description: "Join a welcoming group of dancers who encourage and inspire each other every step of the way.",
  },
  {
    icon: Music,
    title: "Express Yourself",
    description: "Build confidence and self-expression through the art of dance in a judgment-free environment.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="relative py-20 md:py-32 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-hero-title">
            Dance Your Way to
            <span className="text-primary block">Wellness & Joy</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8" data-testid="text-hero-subtitle">
            Join Trupti Dance Academy in Melissa, Texas for BollyX fitness and Bollywood dance classes. 
            Fun for kids, teens, and adults of all skill levels.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/classes">
              <Button size="lg" data-testid="button-view-classes">
                View Classes
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" data-testid="button-enquire">
                Enquire Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12" data-testid="text-benefits-title">
            Why Dance With Us?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="hover-elevate" data-testid={`card-benefit-${index}`}>
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground text-sm">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6" data-testid="text-cta-title">
              Classes for Every Age & Level
            </h2>
            <p className="text-muted-foreground mb-8">
              From tiny dancers aged 4 to adults looking for a fun workout, we have the perfect class for you. 
              Our expert-led sessions focus on technique, fitness, and most importantly - having a great time!
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/classes">
                <Button variant="secondary" data-testid="button-kids-classes">Kids Classes</Button>
              </Link>
              <Link href="/classes">
                <Button variant="secondary" data-testid="button-teen-classes">Teen Classes</Button>
              </Link>
              <Link href="/classes">
                <Button variant="secondary" data-testid="button-adult-classes">Adult Classes</Button>
              </Link>
              <Link href="/classes">
                <Button variant="secondary" data-testid="button-bollyx-classes">BollyX Fitness</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Start Dancing?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Take the first step towards a healthier, happier you. Join our vibrant dance community today!
          </p>
          <Link href="/classes">
            <Button size="lg" data-testid="button-enroll-cta">
              Enroll Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
