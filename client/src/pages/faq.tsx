import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const faqs = [
  {
    question: "What should I wear to class?",
    answer: "Wear comfortable, breathable clothing that allows you to move freely. Athletic wear like leggings, t-shirts, or tank tops work great. Avoid jeans or restrictive clothing. We dance barefoot or in dance socks, so no special shoes are required.",
  },
  {
    question: "Do I need any prior dance experience?",
    answer: "Not at all! Our classes are designed for all experience levels. Our instructors break down moves step by step, so even complete beginners can follow along and have fun. We focus on enjoyment and fitness, not perfection.",
  },
  {
    question: "What is BollyX?",
    answer: "BollyX is a Bollywood-inspired dance fitness program that combines dynamic choreography with the latest music from around the world. It's a high-energy cardio workout disguised as a dance party! No dance experience necessary.",
  },
  {
    question: "How do I enroll in a class?",
    answer: "Simply browse our class schedule, select the class you're interested in, and click 'Enroll Now'. You'll fill out a short form with your information and complete the payment through our secure checkout. You'll receive a confirmation email with all the details.",
  },
  {
    question: "What is your cancellation/refund policy?",
    answer: "We understand that plans can change. Cancellations made 48 hours or more before the class start time are eligible for a full refund or class credit. Cancellations made less than 48 hours in advance may be eligible for class credit only. No-shows are not refundable. Please contact us directly for any special circumstances.",
  },
  {
    question: "Can I try a class before committing?",
    answer: "Absolutely! We occasionally offer trial classes or drop-in sessions. Contact us to learn about current opportunities to try out a class before enrolling in a full session.",
  },
  {
    question: "What age groups do you serve?",
    answer: "We offer classes for all ages! Our programs include Kids Dance (ages 4-7 and 7-12), Teen Dance (ages 12-18), Adult Ladies Dance, and BollyX Fitness (ages 16+). There's something for everyone in the family!",
  },
  {
    question: "Where are classes held?",
    answer: "Our classes are held at the Melissa Community Center in Melissa, Texas. The address and room details will be provided in your enrollment confirmation email.",
  },
  {
    question: "What if my child has allergies or special needs?",
    answer: "Please let us know about any allergies, medical conditions, or special needs when you enroll. We want to ensure a safe and comfortable experience for all our students. Use the notes field in the enrollment form or contact us directly.",
  },
];

export default function FAQ() {
  return (
    <div className="py-12 md:py-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-faq-title">
            Frequently Asked Questions
          </h1>
          <p className="text-muted-foreground">
            Find answers to common questions about our classes and policies.
          </p>
        </div>

        <Accordion type="single" collapsible className="mb-12">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left" data-testid={`accordion-question-${index}`}>
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle>Refund Policy</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-3">
              <p>
                <strong>Full Refund:</strong> Cancellations made 48+ hours before class start.
              </p>
              <p>
                <strong>Class Credit:</strong> Cancellations made less than 48 hours before class.
              </p>
              <p>
                <strong>No Refund:</strong> No-shows without prior notice.
              </p>
              <p>
                Special circumstances will be reviewed on a case-by-case basis. Contact us to discuss.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Privacy Policy</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-3">
              <p>
                We respect your privacy and are committed to protecting your personal information.
              </p>
              <p>
                We collect only the information necessary to process enrollments and communicate about classes.
              </p>
              <p>
                We never sell or share your personal data with third parties for marketing purposes.
              </p>
              <p>
                Payment processing is handled securely through Stripe. We never store your card details.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Still have questions?</h2>
            <p className="text-muted-foreground mb-4">
              We're here to help! Reach out and we'll get back to you as soon as possible.
            </p>
            <Link href="/contact">
              <Button data-testid="button-contact-faq">Contact Us</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
