import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import Stripe from "stripe";
import session from "express-session";
import MemoryStore from "memorystore";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-12-15.clover" })
  : null;

const SessionStore = MemoryStore(session);

declare module "express-session" {
  interface SessionData {
    adminId?: number;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.adminId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "trupti-dance-academy-secret",
      resave: false,
      saveUninitialized: false,
      store: new SessionStore({ checkPeriod: 86400000 }),
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );

  app.get(api.classes.list.path, async (req, res) => {
    try {
      const classes = await storage.getClasses(true);
      res.json(classes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch classes" });
    }
  });

  app.get(api.classes.getBySlug.path, async (req, res) => {
    try {
      const classData = await storage.getClassBySlug(req.params.slug);
      if (!classData) {
        return res.status(404).json({ message: "Class not found" });
      }
      res.json(classData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch class" });
    }
  });

  app.get(api.classes.get.path, async (req, res) => {
    try {
      const classData = await storage.getClassById(Number(req.params.id));
      if (!classData) {
        return res.status(404).json({ message: "Class not found" });
      }
      res.json(classData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch class" });
    }
  });

  app.post(api.enquiries.create.path, async (req, res) => {
    try {
      const input = api.enquiries.create.input.parse(req.body);
      const enquiry = await storage.createEnquiry(input);
      res.status(201).json({ id: enquiry.id, message: "Enquiry submitted successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message, field: error.errors[0].path.join(".") });
      }
      res.status(500).json({ message: "Failed to submit enquiry" });
    }
  });

  app.post(api.enrollments.createCheckoutSession.path, async (req, res) => {
    try {
      const input = api.enrollments.createCheckoutSession.input.extend({
        classId: z.coerce.number(),
        studentAge: z.coerce.number().optional(),
      }).parse(req.body);

      const classData = await storage.getClassById(input.classId);
      if (!classData) {
        return res.status(404).json({ message: "Class not found" });
      }

      const enrollment = await storage.createEnrollment({
        ...input,
        studentAge: input.studentAge ?? null,
      });

      if (!stripe) {
        await storage.createPayment({
          enrollmentId: enrollment.id,
          amountCents: classData.priceCents,
          currency: classData.currency,
          status: "pending",
          stripeSessionId: null,
          paymentIntentId: null,
        });
        return res.json({ checkoutUrl: `/enrollment-success?demo=true` });
      }

      const siteUrl = process.env.SITE_URL || `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;

      const checkoutSession = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: classData.currency.toLowerCase(),
              product_data: {
                name: classData.title,
                description: `${classData.category} - ${classData.scheduleText}`,
              },
              unit_amount: classData.priceCents,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${siteUrl}/enrollment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteUrl}/enrollment-cancel`,
        metadata: {
          enrollmentId: enrollment.id.toString(),
        },
      });

      await storage.createPayment({
        enrollmentId: enrollment.id,
        stripeSessionId: checkoutSession.id,
        amountCents: classData.priceCents,
        currency: classData.currency,
        status: "pending",
        paymentIntentId: null,
      });

      res.json({ checkoutUrl: checkoutSession.url });
    } catch (error) {
      console.error("Checkout session error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message, field: error.errors[0].path.join(".") });
      }
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post(api.stripe.webhook.path, async (req, res) => {
    if (!stripe) {
      return res.json({ received: true });
    }

    const sig = req.headers["stripe-signature"] as string | undefined;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !webhookSecret) {
      return res.status(400).json({ message: "Missing signature or webhook secret" });
    }

    const rawBody = (req as any).rawBody;
    if (!rawBody) {
      return res.status(400).json({ message: "Missing raw body for signature verification" });
    }

    try {
      const event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const payment = await storage.getPaymentByStripeSessionId(session.id);

        if (payment) {
          await storage.updatePaymentStatus(payment.id, "succeeded", session.payment_intent as string);
          await storage.updateEnrollmentStatus(payment.enrollmentId, "PAID");
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).json({ message: "Webhook error" });
    }
  });

  app.post(api.admin.login.path, async (req, res) => {
    try {
      const input = api.admin.login.input.parse(req.body);
      const admin = await storage.validateAdminPassword(input.email, input.password);

      if (!admin) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.adminId = admin.id;
      res.json({ id: admin.id, email: admin.email });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post(api.admin.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get(api.admin.me.path, (req, res) => {
    if (!req.session.adminId) {
      return res.json(null);
    }
    storage.getAdminByEmail("admin@truptidance.fit").then((admin) => {
      if (admin && admin.id === req.session.adminId) {
        res.json({ id: admin.id, email: admin.email });
      } else {
        res.json(null);
      }
    });
  });

  app.get(api.admin.stats.path, requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get(api.admin.enrollments.list.path, requireAdmin, async (req, res) => {
    try {
      const enrollments = await storage.getEnrollments();
      res.json(enrollments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.get(api.admin.enquiries.list.path, requireAdmin, async (req, res) => {
    try {
      const enquiries = await storage.getEnquiries();
      res.json(enquiries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch enquiries" });
    }
  });

  app.patch(api.admin.enquiries.update.path, requireAdmin, async (req, res) => {
    try {
      const input = api.admin.enquiries.update.input.parse(req.body);
      const enquiry = await storage.updateEnquiryStatus(Number(req.params.id), input.status);
      if (!enquiry) {
        return res.status(404).json({ message: "Enquiry not found" });
      }
      res.json({ id: enquiry.id, status: enquiry.status });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update enquiry" });
    }
  });

  app.get(api.admin.payments.list.path, requireAdmin, async (req, res) => {
    try {
      const payments = await storage.getPayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.get(api.admin.classes.list.path, requireAdmin, async (req, res) => {
    try {
      const classes = await storage.getClasses(false);
      res.json(classes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch classes" });
    }
  });

  app.post(api.admin.classes.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.admin.classes.create.input.extend({
        priceCents: z.coerce.number(),
        ageMin: z.coerce.number().optional().nullable(),
        ageMax: z.coerce.number().optional().nullable(),
        capacity: z.coerce.number().optional().nullable(),
      }).parse(req.body);
      const classData = await storage.createClass(input);
      res.status(201).json({ id: classData.id });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message, field: error.errors[0].path.join(".") });
      }
      res.status(500).json({ message: "Failed to create class" });
    }
  });

  app.put(api.admin.classes.update.path, requireAdmin, async (req, res) => {
    try {
      const input = api.admin.classes.update.input.extend({
        priceCents: z.coerce.number().optional(),
        ageMin: z.coerce.number().optional().nullable(),
        ageMax: z.coerce.number().optional().nullable(),
        capacity: z.coerce.number().optional().nullable(),
      }).parse(req.body);
      const classData = await storage.updateClass(Number(req.params.id), input);
      if (!classData) {
        return res.status(404).json({ message: "Class not found" });
      }
      res.json({ id: classData.id });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message, field: error.errors[0].path.join(".") });
      }
      res.status(500).json({ message: "Failed to update class" });
    }
  });

  app.delete(api.admin.classes.delete.path, requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteClass(Number(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Class not found" });
      }
      res.json({ message: "Class deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete class" });
    }
  });

  app.get("/api/admin/enrollments/export", requireAdmin, async (req, res) => {
    try {
      const enrollments = await storage.getEnrollments();
      const csv = [
        ["ID", "Student Name", "Age", "Class", "Guardian Name", "Guardian Email", "Guardian Phone", "Participant Email", "Participant Phone", "Status", "Notes", "Date"].join(","),
        ...enrollments.map((e) =>
          [
            e.id,
            `"${e.studentName}"`,
            e.studentAge || "",
            `"${e.class?.title || ""}"`,
            `"${e.guardianName || ""}"`,
            `"${e.guardianEmail || ""}"`,
            `"${e.guardianPhone || ""}"`,
            `"${e.participantEmail || ""}"`,
            `"${e.participantPhone || ""}"`,
            e.status,
            `"${(e.notes || "").replace(/"/g, '""')}"`,
            e.createdAt ? new Date(e.createdAt).toISOString() : "",
          ].join(",")
        ),
      ].join("\n");
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", 'attachment; filename="enrollments.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export enrollments" });
    }
  });

  app.get("/api/admin/payments/export", requireAdmin, async (req, res) => {
    try {
      const payments = await storage.getPayments();
      const csv = [
        ["ID", "Student Name", "Class", "Amount", "Currency", "Status", "Stripe Session ID", "Payment Intent ID", "Date"].join(","),
        ...payments.map((p) =>
          [
            p.id,
            `"${p.enrollment?.studentName || ""}"`,
            `"${p.enrollment?.class?.title || ""}"`,
            (p.amountCents / 100).toFixed(2),
            p.currency,
            p.status,
            p.stripeSessionId || "",
            p.paymentIntentId || "",
            p.createdAt ? new Date(p.createdAt).toISOString() : "",
          ].join(",")
        ),
      ].join("\n");
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", 'attachment; filename="payments.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export payments" });
    }
  });

  return httpServer;
}

export async function seedDatabase() {
  const existingClasses = await storage.getClasses(false);
  if (existingClasses.length === 0) {
    const seedClasses = [
      {
        title: "Kids Dance (Ages 4-7)",
        slug: "kids-dance-4-7",
        category: "Kids",
        ageMin: 4,
        ageMax: 7,
        description: "Introduce your little ones to the joy of dance! This fun and engaging class helps young dancers develop rhythm, coordination, and creativity through age-appropriate movements set to upbeat music. Perfect for building confidence and making new friends.",
        level: "Beginner",
        scheduleText: "Saturdays 10:00 AM - 10:45 AM",
        locationText: "Melissa Community Center, Melissa, TX",
        priceCents: 6000,
        currency: "USD",
        capacity: 15,
        active: true,
      },
      {
        title: "Kids Dance (Ages 7-12)",
        slug: "kids-dance-7-12",
        category: "Kids",
        ageMin: 7,
        ageMax: 12,
        description: "Take your child's dance skills to the next level! This class introduces more complex choreography and dance styles while keeping the focus on fun and self-expression. Dancers will build strength, flexibility, and performance skills.",
        level: "Beginner to Intermediate",
        scheduleText: "Saturdays 11:00 AM - 12:00 PM",
        locationText: "Melissa Community Center, Melissa, TX",
        priceCents: 7500,
        currency: "USD",
        capacity: 15,
        active: true,
      },
      {
        title: "Teen Dance (Ages 12-18)",
        slug: "teen-dance-12-18",
        category: "Teens",
        ageMin: 12,
        ageMax: 18,
        description: "A dynamic dance class designed for teens! Learn contemporary choreography blending various dance styles including Bollywood, hip-hop, and modern dance. Build confidence, express yourself, and get a great workout.",
        level: "All Levels",
        scheduleText: "Fridays 5:00 PM - 6:00 PM",
        locationText: "Melissa Community Center, Melissa, TX",
        priceCents: 8000,
        currency: "USD",
        capacity: 20,
        active: true,
      },
      {
        title: "Adults Ladies Dance",
        slug: "adults-ladies-dance",
        category: "Adults",
        ageMin: 18,
        ageMax: null,
        description: "A welcoming space for women of all ages and skill levels to explore dance! Learn graceful Bollywood choreography, build strength and flexibility, and enjoy the camaraderie of fellow dance enthusiasts. No prior experience needed.",
        level: "All Levels",
        scheduleText: "Tuesdays & Thursdays 7:00 PM - 8:00 PM",
        locationText: "Melissa Community Center, Melissa, TX",
        priceCents: 9500,
        currency: "USD",
        capacity: 25,
        active: true,
      },
      {
        title: "BollyX Fitness",
        slug: "bollyx-fitness",
        category: "BollyX",
        ageMin: 16,
        ageMax: null,
        description: "Get ready to sweat! BollyX is a Bollywood-inspired dance fitness program that combines dynamic choreography with the latest music from around the world. Burn calories, tone muscles, and have an absolute blast in this high-energy cardio workout.",
        level: "All Fitness Levels",
        scheduleText: "Mondays & Wednesdays 6:30 PM - 7:30 PM",
        locationText: "Melissa Community Center, Melissa, TX",
        priceCents: 8500,
        currency: "USD",
        capacity: 30,
        active: true,
      },
    ];

    for (const classData of seedClasses) {
      await storage.createClass(classData);
    }
    console.log("Seeded 5 dance classes");
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@truptidance.fit";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const existingAdmin = await storage.getAdminByEmail(adminEmail);
  if (!existingAdmin) {
    await storage.createAdmin(adminEmail, adminPassword);
    console.log(`Created admin user: ${adminEmail}`);
  }
}
