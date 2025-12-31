import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, ArrowLeft, MessageSquare } from "lucide-react";

export default function EnrollmentCancel() {
  return (
    <div className="py-12 md:py-20 min-h-[60vh] flex items-center justify-center">
      <div className="container mx-auto px-4 max-w-lg text-center">
        <Card>
          <CardContent className="pt-8 pb-8 space-y-6">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center">
              <XCircle className="h-8 w-8 text-muted-foreground" />
            </div>
            
            <div>
              <h1 className="text-2xl font-bold mb-2" data-testid="text-cancel-title">
                Enrollment Cancelled
              </h1>
              <p className="text-muted-foreground">
                Your enrollment was not completed. Don't worry - no payment was processed.
              </p>
            </div>

            <div className="bg-muted/50 rounded-md p-4">
              <p className="text-sm text-muted-foreground">
                If you encountered any issues or have questions about our classes, 
                please don't hesitate to reach out. We're here to help!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/classes">
                <Button variant="outline" data-testid="button-back-classes">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Classes
                </Button>
              </Link>
              <Link href="/contact">
                <Button data-testid="button-contact-us">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Contact Us
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
