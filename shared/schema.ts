import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  ageMin: integer("age_min"),
  ageMax: integer("age_max"),
  description: text("description").notNull(),
  level: text("level").notNull(),
  scheduleText: text("schedule_text").notNull(),
  locationText: text("location_text").notNull(),
  priceCents: integer("price_cents").notNull(),
  currency: text("currency").notNull().default("USD"),
  capacity: integer("capacity"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  message: text("message").notNull(),
  interestedCategory: text("interested_category"),
  preferredContactMethod: text("preferred_contact_method"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").notNull().references(() => classes.id),
  studentName: text("student_name").notNull(),
  studentAge: integer("student_age"),
  guardianName: text("guardian_name"),
  guardianEmail: text("guardian_email"),
  guardianPhone: text("guardian_phone"),
  participantEmail: text("participant_email"),
  participantPhone: text("participant_phone"),
  notes: text("notes"),
  status: text("status").notNull().default("PENDING_PAYMENT"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  enrollmentId: integer("enrollment_id").notNull().references(() => enrollments.id),
  stripeSessionId: text("stripe_session_id"),
  paymentIntentId: text("payment_intent_id"),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull().default("USD"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const classesRelations = relations(classes, ({ many }) => ({
  enrollments: many(enrollments),
}));

export const enrollmentsRelations = relations(enrollments, ({ one, many }) => ({
  class: one(classes, { fields: [enrollments.classId], references: [classes.id] }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  enrollment: one(enrollments, { fields: [payments.enrollmentId], references: [enrollments.id] }),
}));

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({ id: true, createdAt: true });
export const insertClassSchema = createInsertSchema(classes).omit({ id: true, createdAt: true, updatedAt: true });
export const insertEnquirySchema = createInsertSchema(enquiries).omit({ id: true, createdAt: true, status: true });
export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({ id: true, createdAt: true, status: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true });

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;

export type Class = typeof classes.$inferSelect;
export type InsertClass = z.infer<typeof insertClassSchema>;

export type Enquiry = typeof enquiries.$inferSelect;
export type InsertEnquiry = z.infer<typeof insertEnquirySchema>;

export type Enrollment = typeof enrollments.$inferSelect;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type CreateClassRequest = InsertClass;
export type UpdateClassRequest = Partial<InsertClass>;
export type ClassResponse = Class;

export type CreateEnquiryRequest = InsertEnquiry;
export type EnquiryResponse = Enquiry;
export type UpdateEnquiryStatusRequest = { status: "new" | "contacted" | "resolved" };

export type CreateEnrollmentRequest = InsertEnrollment;
export type EnrollmentResponse = Enrollment & { class?: Class };

export type AdminLoginRequest = { email: string; password: string };
export type AdminUserResponse = Omit<AdminUser, "passwordHash">;

export type DashboardStats = {
  totalEnrollments: number;
  last30DaysEnrollments: number;
  totalRevenue: number;
  last30DaysRevenue: number;
};

export type EnrollmentWithClass = Enrollment & { class: Class };
export type PaymentWithEnrollment = Payment & { enrollment: EnrollmentWithClass };
