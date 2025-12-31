import { db } from "./db";
import {
  adminUsers,
  classes,
  enquiries,
  enrollments,
  payments,
  type Class,
  type InsertClass,
  type Enquiry,
  type InsertEnquiry,
  type Enrollment,
  type InsertEnrollment,
  type Payment,
  type InsertPayment,
  type AdminUser,
} from "@shared/schema";
import { eq, desc, gte, and, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  getClasses(activeOnly?: boolean): Promise<Class[]>;
  getClassById(id: number): Promise<Class | undefined>;
  getClassBySlug(slug: string): Promise<Class | undefined>;
  createClass(data: InsertClass): Promise<Class>;
  updateClass(id: number, data: Partial<InsertClass>): Promise<Class | undefined>;
  deleteClass(id: number): Promise<boolean>;

  createEnquiry(data: InsertEnquiry): Promise<Enquiry>;
  getEnquiries(): Promise<Enquiry[]>;
  updateEnquiryStatus(id: number, status: string): Promise<Enquiry | undefined>;

  createEnrollment(data: InsertEnrollment): Promise<Enrollment>;
  getEnrollments(): Promise<(Enrollment & { class?: Class })[]>;
  getEnrollmentById(id: number): Promise<Enrollment | undefined>;
  updateEnrollmentStatus(id: number, status: string): Promise<Enrollment | undefined>;

  createPayment(data: InsertPayment): Promise<Payment>;
  getPayments(): Promise<(Payment & { enrollment?: Enrollment & { class?: Class } })[]>;
  getPaymentByStripeSessionId(sessionId: string): Promise<Payment | undefined>;
  updatePaymentStatus(id: number, status: string, paymentIntentId?: string): Promise<Payment | undefined>;

  getAdminByEmail(email: string): Promise<AdminUser | undefined>;
  createAdmin(email: string, password: string): Promise<AdminUser>;
  validateAdminPassword(email: string, password: string): Promise<AdminUser | null>;

  getDashboardStats(): Promise<{
    totalEnrollments: number;
    last30DaysEnrollments: number;
    totalRevenue: number;
    last30DaysRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getClasses(activeOnly = true): Promise<Class[]> {
    if (activeOnly) {
      return await db.select().from(classes).where(eq(classes.active, true)).orderBy(classes.title);
    }
    return await db.select().from(classes).orderBy(classes.title);
  }

  async getClassById(id: number): Promise<Class | undefined> {
    const [result] = await db.select().from(classes).where(eq(classes.id, id));
    return result;
  }

  async getClassBySlug(slug: string): Promise<Class | undefined> {
    const [result] = await db.select().from(classes).where(eq(classes.slug, slug));
    return result;
  }

  async createClass(data: InsertClass): Promise<Class> {
    const [result] = await db.insert(classes).values(data).returning();
    return result;
  }

  async updateClass(id: number, data: Partial<InsertClass>): Promise<Class | undefined> {
    const [result] = await db.update(classes).set({ ...data, updatedAt: new Date() }).where(eq(classes.id, id)).returning();
    return result;
  }

  async deleteClass(id: number): Promise<boolean> {
    const result = await db.delete(classes).where(eq(classes.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async createEnquiry(data: InsertEnquiry): Promise<Enquiry> {
    const [result] = await db.insert(enquiries).values(data).returning();
    return result;
  }

  async getEnquiries(): Promise<Enquiry[]> {
    return await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  }

  async updateEnquiryStatus(id: number, status: string): Promise<Enquiry | undefined> {
    const [result] = await db.update(enquiries).set({ status }).where(eq(enquiries.id, id)).returning();
    return result;
  }

  async createEnrollment(data: InsertEnrollment): Promise<Enrollment> {
    const [result] = await db.insert(enrollments).values(data).returning();
    return result;
  }

  async getEnrollments(): Promise<(Enrollment & { class?: Class })[]> {
    const results = await db.select().from(enrollments).orderBy(desc(enrollments.createdAt));
    const enriched = await Promise.all(
      results.map(async (enrollment) => {
        const classData = await this.getClassById(enrollment.classId);
        return { ...enrollment, class: classData };
      })
    );
    return enriched;
  }

  async getEnrollmentById(id: number): Promise<Enrollment | undefined> {
    const [result] = await db.select().from(enrollments).where(eq(enrollments.id, id));
    return result;
  }

  async updateEnrollmentStatus(id: number, status: string): Promise<Enrollment | undefined> {
    const [result] = await db.update(enrollments).set({ status }).where(eq(enrollments.id, id)).returning();
    return result;
  }

  async createPayment(data: InsertPayment): Promise<Payment> {
    const [result] = await db.insert(payments).values(data).returning();
    return result;
  }

  async getPayments(): Promise<(Payment & { enrollment?: Enrollment & { class?: Class } })[]> {
    const results = await db.select().from(payments).orderBy(desc(payments.createdAt));
    const enriched = await Promise.all(
      results.map(async (payment) => {
        const enrollment = await this.getEnrollmentById(payment.enrollmentId);
        if (enrollment) {
          const classData = await this.getClassById(enrollment.classId);
          return { ...payment, enrollment: { ...enrollment, class: classData } };
        }
        return { ...payment, enrollment: undefined };
      })
    );
    return enriched;
  }

  async getPaymentByStripeSessionId(sessionId: string): Promise<Payment | undefined> {
    const [result] = await db.select().from(payments).where(eq(payments.stripeSessionId, sessionId));
    return result;
  }

  async updatePaymentStatus(id: number, status: string, paymentIntentId?: string): Promise<Payment | undefined> {
    const updateData: Partial<Payment> = { status };
    if (paymentIntentId) {
      updateData.paymentIntentId = paymentIntentId;
    }
    const [result] = await db.update(payments).set(updateData).where(eq(payments.id, id)).returning();
    return result;
  }

  async getAdminByEmail(email: string): Promise<AdminUser | undefined> {
    const [result] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return result;
  }

  async createAdmin(email: string, password: string): Promise<AdminUser> {
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await db.insert(adminUsers).values({ email, passwordHash }).returning();
    return result;
  }

  async validateAdminPassword(email: string, password: string): Promise<AdminUser | null> {
    const admin = await this.getAdminByEmail(email);
    if (!admin) return null;
    const valid = await bcrypt.compare(password, admin.passwordHash);
    return valid ? admin : null;
  }

  async getDashboardStats(): Promise<{
    totalEnrollments: number;
    last30DaysEnrollments: number;
    totalRevenue: number;
    last30DaysRevenue: number;
  }> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const allEnrollments = await db.select().from(enrollments);
    const paidEnrollments = allEnrollments.filter((e) => e.status === "PAID");
    const recentEnrollments = paidEnrollments.filter((e) => e.createdAt && new Date(e.createdAt) >= thirtyDaysAgo);

    const allPayments = await db.select().from(payments).where(eq(payments.status, "succeeded"));
    const recentPayments = allPayments.filter((p) => p.createdAt && new Date(p.createdAt) >= thirtyDaysAgo);

    return {
      totalEnrollments: paidEnrollments.length,
      last30DaysEnrollments: recentEnrollments.length,
      totalRevenue: allPayments.reduce((sum, p) => sum + p.amountCents, 0),
      last30DaysRevenue: recentPayments.reduce((sum, p) => sum + p.amountCents, 0),
    };
  }
}

export const storage = new DatabaseStorage();
