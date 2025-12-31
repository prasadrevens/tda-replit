import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Home, Calendar } from "lucide-react";

export default function EnrollmentSuccess() {
  return (
    <div className="py-12 md:py-20 min-h-[60vh] flex items-center justify-center">
      <div className="container mx-auto px-4 max-w-lg text-center">
        <Card>
          <CardContent className="pt-8 pb-8 space-y-6">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mx-auto flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            
            <div>
              <h1 className="text-2xl font-bold mb-2" data-testid="text-success-title">
                Enrollment Successful!
              </h1>
              <p className="text-muted-foreground">
                Thank you for enrolling! Your payment has been processed successfully. 
                You'll receive a confirmation email shortly with all the class details.
              </p>
            </div>

            <div className="bg-muted/50 rounded-md p-4 text-left">
              <h3 className="font-medium mb-2">What's Next?</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 mt-0.5 text-primary" />
                  <span>Mark your calendar with the class schedule</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-primary" />
                  <span>Check your email for confirmation details</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-primary" />
                  <span>Wear comfortable clothes and come ready to dance!</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/">
                <Button variant="outline" data-testid="button-home">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <Link href="/classes">
                <Button data-testid="button-view-more-classes">
                  View More Classes
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
