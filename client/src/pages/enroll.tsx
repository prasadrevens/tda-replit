import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import type { ClassResponse } from "@shared/routes";

const enrollmentSchema = z.object({
  studentName: z.string().min(2, "Student name must be at least 2 characters"),
  studentAge: z.coerce.number().min(4, "Minimum age is 4").max(100, "Please enter a valid age"),
  guardianName: z.string().optional(),
  guardianEmail: z.string().email("Please enter a valid email").optional().or(z.literal("")),
  guardianPhone: z.string().optional(),
  participantEmail: z.string().email("Please enter a valid email").optional().or(z.literal("")),
  participantPhone: z.string().optional(),
  notes: z.string().optional(),
}).refine((data) => {
  if (data.studentAge < 18) {
    return data.guardianName && data.guardianEmail;
  }
  return data.participantEmail;
}, {
  message: "For minors, guardian name and email are required. For adults, participant email is required.",
  path: ["guardianEmail"],
});

type EnrollmentFormData = z.infer<typeof enrollmentSchema>;

export default function Enroll() {
  const { classId } = useParams<{ classId: string }>();
  const { toast } = useToast();

  const { data: classData, isLoading } = useQuery<ClassResponse>({
    queryKey: ["/api/classes", classId],
    enabled: !!classId,
  });

  const form = useForm<EnrollmentFormData>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: {
      studentName: "",
      studentAge: 18,
      guardianName: "",
      guardianEmail: "",
      guardianPhone: "",
      participantEmail: "",
      participantPhone: "",
      notes: "",
    },
  });

  const studentAge = form.watch("studentAge");
  const isMinor = studentAge < 18;

  const mutation = useMutation({
    mutationFn: async (data: EnrollmentFormData) => {
      const response = await apiRequest("/api/enrollments/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({
          ...data,
          classId: Number(classId),
        }),
        headers: { "Content-Type": "application/json" },
      });
      return response;
    },
    onSuccess: (data: { checkoutUrl: string }) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create checkout session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EnrollmentFormData) => {
    mutation.mutate(data);
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  if (isLoading) {
    return (
      <div className="py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="py-12 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-2xl font-bold mb-4">Class Not Found</h1>
          <Link href="/classes">
            <Button data-testid="button-back-to-classes">Back to Classes</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 md:py-20">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link href={`/classes/${classData.slug}`}>
          <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Class Details
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Enrolling In</CardTitle>
            <CardDescription className="flex items-center justify-between gap-4 flex-wrap pt-2">
              <span className="text-lg font-medium text-foreground">{classData.title}</span>
              <span className="text-lg font-bold text-primary">{formatPrice(classData.priceCents)}</span>
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
            <CardDescription>
              Fill in the details below to complete your enrollment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="studentName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Full name" {...field} data-testid="input-student-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="studentAge"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student Age *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={4}
                            max={100}
                            {...field}
                            data-testid="input-student-age"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {isMinor ? (
                  <>
                    <div className="border-t pt-6">
                      <h3 className="font-medium mb-4">Parent/Guardian Information</h3>
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name="guardianName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Guardian Name *</FormLabel>
                              <FormControl>
                                <Input placeholder="Parent/Guardian name" {...field} data-testid="input-guardian-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="guardianEmail"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Guardian Email *</FormLabel>
                                <FormControl>
                                  <Input type="email" placeholder="guardian@email.com" {...field} data-testid="input-guardian-email" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="guardianPhone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Guardian Phone</FormLabel>
                                <FormControl>
                                  <Input placeholder="(555) 123-4567" {...field} data-testid="input-guardian-phone" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="border-t pt-6">
                    <h3 className="font-medium mb-4">Contact Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="participantEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="your@email.com" {...field} data-testid="input-participant-email" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="participantPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input placeholder="(555) 123-4567" {...field} data-testid="input-participant-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Any allergies, medical conditions, or special requests..."
                          {...field}
                          data-testid="textarea-notes"
                        />
                      </FormControl>
                      <FormDescription>
                        Optional: Let us know about any special requirements.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-4 rounded-md">
                  <ShieldCheck className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>
                    Your payment will be processed securely through Stripe. 
                    We never store your card details.
                  </span>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={mutation.isPending}
                  data-testid="button-proceed-payment"
                >
                  {mutation.isPending ? (
                    "Processing..."
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Proceed to Payment - {formatPrice(classData.priceCents)}
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
