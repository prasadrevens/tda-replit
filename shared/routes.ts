import { z } from "zod";
import { insertClassSchema, insertEnquirySchema, insertEnrollmentSchema } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  classes: {
    list: {
      method: "GET" as const,
      path: "/api/classes",
      responses: {
        200: z.array(z.object({
          id: z.number(),
          title: z.string(),
          slug: z.string(),
          category: z.string(),
          ageMin: z.number().nullable(),
          ageMax: z.number().nullable(),
          description: z.string(),
          level: z.string(),
          scheduleText: z.string(),
          locationText: z.string(),
          priceCents: z.number(),
          currency: z.string(),
          capacity: z.number().nullable(),
          active: z.boolean(),
          createdAt: z.string().nullable(),
          updatedAt: z.string().nullable(),
        })),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/classes/:id",
      responses: {
        200: z.object({
          id: z.number(),
          title: z.string(),
          slug: z.string(),
          category: z.string(),
          ageMin: z.number().nullable(),
          ageMax: z.number().nullable(),
          description: z.string(),
          level: z.string(),
          scheduleText: z.string(),
          locationText: z.string(),
          priceCents: z.number(),
          currency: z.string(),
          capacity: z.number().nullable(),
          active: z.boolean(),
          createdAt: z.string().nullable(),
          updatedAt: z.string().nullable(),
        }),
        404: errorSchemas.notFound,
      },
    },
    getBySlug: {
      method: "GET" as const,
      path: "/api/classes/slug/:slug",
      responses: {
        200: z.object({
          id: z.number(),
          title: z.string(),
          slug: z.string(),
          category: z.string(),
          ageMin: z.number().nullable(),
          ageMax: z.number().nullable(),
          description: z.string(),
          level: z.string(),
          scheduleText: z.string(),
          locationText: z.string(),
          priceCents: z.number(),
          currency: z.string(),
          capacity: z.number().nullable(),
          active: z.boolean(),
          createdAt: z.string().nullable(),
          updatedAt: z.string().nullable(),
        }),
        404: errorSchemas.notFound,
      },
    },
  },
  enquiries: {
    create: {
      method: "POST" as const,
      path: "/api/enquiries",
      input: insertEnquirySchema,
      responses: {
        201: z.object({ id: z.number(), message: z.string() }),
        400: errorSchemas.validation,
      },
    },
  },
  enrollments: {
    createCheckoutSession: {
      method: "POST" as const,
      path: "/api/enrollments/create-checkout-session",
      input: insertEnrollmentSchema,
      responses: {
        200: z.object({ checkoutUrl: z.string() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    success: {
      method: "GET" as const,
      path: "/api/enrollments/success",
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
  },
  stripe: {
    webhook: {
      method: "POST" as const,
      path: "/api/stripe/webhook",
      responses: {
        200: z.object({ received: z.boolean() }),
      },
    },
  },
  admin: {
    login: {
      method: "POST" as const,
      path: "/api/admin/login",
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: {
        200: z.object({ id: z.number(), email: z.string() }),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/admin/logout",
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/admin/me",
      responses: {
        200: z.object({ id: z.number(), email: z.string() }).nullable(),
        401: errorSchemas.unauthorized,
      },
    },
    stats: {
      method: "GET" as const,
      path: "/api/admin/stats",
      responses: {
        200: z.object({
          totalEnrollments: z.number(),
          last30DaysEnrollments: z.number(),
          totalRevenue: z.number(),
          last30DaysRevenue: z.number(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    enrollments: {
      list: {
        method: "GET" as const,
        path: "/api/admin/enrollments",
        responses: {
          200: z.array(z.object({
            id: z.number(),
            classId: z.number(),
            studentName: z.string(),
            studentAge: z.number().nullable(),
            guardianName: z.string().nullable(),
            guardianEmail: z.string().nullable(),
            guardianPhone: z.string().nullable(),
            participantEmail: z.string().nullable(),
            participantPhone: z.string().nullable(),
            notes: z.string().nullable(),
            status: z.string(),
            createdAt: z.string().nullable(),
            class: z.object({
              id: z.number(),
              title: z.string(),
              category: z.string(),
            }).optional(),
          })),
          401: errorSchemas.unauthorized,
        },
      },
    },
    enquiries: {
      list: {
        method: "GET" as const,
        path: "/api/admin/enquiries",
        responses: {
          200: z.array(z.object({
            id: z.number(),
            name: z.string(),
            email: z.string(),
            phone: z.string().nullable(),
            message: z.string(),
            interestedCategory: z.string().nullable(),
            preferredContactMethod: z.string().nullable(),
            status: z.string(),
            createdAt: z.string().nullable(),
          })),
          401: errorSchemas.unauthorized,
        },
      },
      update: {
        method: "PATCH" as const,
        path: "/api/admin/enquiries/:id",
        input: z.object({ status: z.enum(["new", "contacted", "resolved"]) }),
        responses: {
          200: z.object({ id: z.number(), status: z.string() }),
          401: errorSchemas.unauthorized,
          404: errorSchemas.notFound,
        },
      },
    },
    payments: {
      list: {
        method: "GET" as const,
        path: "/api/admin/payments",
        responses: {
          200: z.array(z.object({
            id: z.number(),
            enrollmentId: z.number(),
            stripeSessionId: z.string().nullable(),
            paymentIntentId: z.string().nullable(),
            amountCents: z.number(),
            currency: z.string(),
            status: z.string(),
            createdAt: z.string().nullable(),
            enrollment: z.object({
              id: z.number(),
              studentName: z.string(),
              class: z.object({
                id: z.number(),
                title: z.string(),
              }),
            }).optional(),
          })),
          401: errorSchemas.unauthorized,
        },
      },
    },
    classes: {
      list: {
        method: "GET" as const,
        path: "/api/admin/classes",
        responses: {
          200: z.array(z.object({
            id: z.number(),
            title: z.string(),
            slug: z.string(),
            category: z.string(),
            ageMin: z.number().nullable(),
            ageMax: z.number().nullable(),
            description: z.string(),
            level: z.string(),
            scheduleText: z.string(),
            locationText: z.string(),
            priceCents: z.number(),
            currency: z.string(),
            capacity: z.number().nullable(),
            active: z.boolean(),
            createdAt: z.string().nullable(),
            updatedAt: z.string().nullable(),
          })),
          401: errorSchemas.unauthorized,
        },
      },
      create: {
        method: "POST" as const,
        path: "/api/admin/classes",
        input: insertClassSchema,
        responses: {
          201: z.object({ id: z.number() }),
          400: errorSchemas.validation,
          401: errorSchemas.unauthorized,
        },
      },
      update: {
        method: "PUT" as const,
        path: "/api/admin/classes/:id",
        input: insertClassSchema.partial(),
        responses: {
          200: z.object({ id: z.number() }),
          400: errorSchemas.validation,
          401: errorSchemas.unauthorized,
          404: errorSchemas.notFound,
        },
      },
      delete: {
        method: "DELETE" as const,
        path: "/api/admin/classes/:id",
        responses: {
          200: z.object({ message: z.string() }),
          401: errorSchemas.unauthorized,
          404: errorSchemas.notFound,
        },
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type ClassListResponse = z.infer<typeof api.classes.list.responses[200]>;
export type ClassResponse = z.infer<typeof api.classes.get.responses[200]>;
export type EnquiryInput = z.infer<typeof api.enquiries.create.input>;
export type EnrollmentInput = z.infer<typeof api.enrollments.createCheckoutSession.input>;
export type AdminLoginInput = z.infer<typeof api.admin.login.input>;
export type DashboardStats = z.infer<typeof api.admin.stats.responses[200]>;
