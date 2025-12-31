import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Users, DollarSign, MessageSquare, BookOpen, LogOut, Download, Plus, Pencil, Trash2, Search } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import type { DashboardStats } from "@shared/routes";

const classFormSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().min(2, "Slug is required"),
  category: z.string().min(1, "Category is required"),
  ageMin: z.coerce.number().nullable().optional(),
  ageMax: z.coerce.number().nullable().optional(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  level: z.string().min(1, "Level is required"),
  scheduleText: z.string().min(1, "Schedule is required"),
  locationText: z.string().min(1, "Location is required"),
  priceCents: z.coerce.number().min(0, "Price must be positive"),
  currency: z.string().default("USD"),
  capacity: z.coerce.number().nullable().optional(),
  active: z.boolean().default(true),
});

type ClassFormData = z.infer<typeof classFormSchema>;

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [enrollmentSearch, setEnrollmentSearch] = useState("");
  const [enrollmentClassFilter, setEnrollmentClassFilter] = useState("all");
  const [enrollmentStatusFilter, setEnrollmentStatusFilter] = useState("all");

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<any>(null);
  const [deleteClassId, setDeleteClassId] = useState<number | null>(null);

  const { data: admin, isLoading: adminLoading } = useQuery({
    queryKey: ["/api/admin/me"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/stats"],
    enabled: !!admin,
  });

  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery({
    queryKey: ["/api/admin/enrollments"],
    enabled: !!admin,
  });

  const { data: enquiries, isLoading: enquiriesLoading } = useQuery({
    queryKey: ["/api/admin/enquiries"],
    enabled: !!admin,
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ["/api/admin/payments"],
    enabled: !!admin,
  });

  const { data: classes, isLoading: classesLoading } = useQuery({
    queryKey: ["/api/admin/classes"],
    enabled: !!admin,
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/logout"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
      setLocation("/admin/login");
    },
  });

  const updateEnquiryMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/admin/enquiries/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/enquiries"] });
      toast({ title: "Enquiry updated" });
    },
  });

  const createClassMutation = useMutation({
    mutationFn: (data: ClassFormData) =>
      apiRequest("POST", "/api/admin/classes", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/classes"] });
      setClassModalOpen(false);
      toast({ title: "Class created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create class", variant: "destructive" });
    },
  });

  const updateClassMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ClassFormData> }) =>
      apiRequest("PUT", `/api/admin/classes/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/classes"] });
      setClassModalOpen(false);
      setEditingClass(null);
      toast({ title: "Class updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update class", variant: "destructive" });
    },
  });

  const deleteClassMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("DELETE", `/api/admin/classes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/classes"] });
      setDeleteClassId(null);
      toast({ title: "Class deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete class", variant: "destructive" });
    },
  });

  const classForm = useForm<ClassFormData>({
    resolver: zodResolver(classFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      category: "",
      ageMin: null,
      ageMax: null,
      description: "",
      level: "",
      scheduleText: "",
      locationText: "Melissa Community Center, Melissa, TX",
      priceCents: 0,
      currency: "USD",
      capacity: null,
      active: true,
    },
  });

  useEffect(() => {
    if (editingClass) {
      classForm.reset({
        title: editingClass.title,
        slug: editingClass.slug,
        category: editingClass.category,
        ageMin: editingClass.ageMin,
        ageMax: editingClass.ageMax,
        description: editingClass.description,
        level: editingClass.level,
        scheduleText: editingClass.scheduleText,
        locationText: editingClass.locationText,
        priceCents: editingClass.priceCents,
        currency: editingClass.currency,
        capacity: editingClass.capacity,
        active: editingClass.active,
      });
    } else {
      classForm.reset({
        title: "",
        slug: "",
        category: "",
        ageMin: null,
        ageMax: null,
        description: "",
        level: "",
        scheduleText: "",
        locationText: "Melissa Community Center, Melissa, TX",
        priceCents: 0,
        currency: "USD",
        capacity: null,
        active: true,
      });
    }
  }, [editingClass, classForm]);

  useEffect(() => {
    if (!adminLoading && !admin) {
      setLocation("/admin/login");
    }
  }, [admin, adminLoading, setLocation]);

  const filteredEnrollments = useMemo(() => {
    if (!enrollments) return [];
    return (enrollments as any[]).filter((e) => {
      const matchesSearch =
        enrollmentSearch === "" ||
        e.studentName?.toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
        e.guardianEmail?.toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
        e.participantEmail?.toLowerCase().includes(enrollmentSearch.toLowerCase());
      const matchesClass =
        enrollmentClassFilter === "all" || e.classId?.toString() === enrollmentClassFilter;
      const matchesStatus =
        enrollmentStatusFilter === "all" || e.status === enrollmentStatusFilter;
      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [enrollments, enrollmentSearch, enrollmentClassFilter, enrollmentStatusFilter]);

  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-8 w-32" />
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleClassSubmit = (data: ClassFormData) => {
    if (editingClass) {
      updateClassMutation.mutate({ id: editingClass.id, data });
    } else {
      createClassMutation.mutate(data);
    }
  };

  const openEditClass = (classItem: any) => {
    setEditingClass(classItem);
    setClassModalOpen(true);
  };

  const openNewClass = () => {
    setEditingClass(null);
    setClassModalOpen(true);
  };

  const exportEnrollments = () => {
    window.open("/api/admin/enrollments/export", "_blank");
  };

  const exportPayments = () => {
    window.open("/api/admin/payments/export", "_blank");
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
          <h1 className="text-xl font-bold" data-testid="text-admin-title">Admin Dashboard</h1>
          <Button variant="ghost" onClick={() => logoutMutation.mutate()} data-testid="button-logout">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <>
                  <div className="text-2xl font-bold" data-testid="text-total-enrollments">
                    {stats?.totalEnrollments || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    +{stats?.last30DaysEnrollments || 0} last 30 days
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold" data-testid="text-total-revenue">
                    {formatPrice(stats?.totalRevenue || 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    +{formatPrice(stats?.last30DaysRevenue || 0)} last 30 days
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Enquiries</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {enquiriesLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <>
                  <div className="text-2xl font-bold" data-testid="text-total-enquiries">
                    {(enquiries as any[])?.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {(enquiries as any[])?.filter((e: any) => e.status === "new").length || 0} new
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Classes</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {classesLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <>
                  <div className="text-2xl font-bold" data-testid="text-total-classes">
                    {(classes as any[])?.filter((c: any) => c.active).length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {(classes as any[])?.length || 0} total
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="enrollments" className="space-y-4">
          <TabsList>
            <TabsTrigger value="enrollments" data-testid="tab-enrollments">Enrollments</TabsTrigger>
            <TabsTrigger value="enquiries" data-testid="tab-enquiries">Enquiries</TabsTrigger>
            <TabsTrigger value="payments" data-testid="tab-payments">Payments</TabsTrigger>
            <TabsTrigger value="classes" data-testid="tab-classes">Classes</TabsTrigger>
          </TabsList>

          <TabsContent value="enrollments">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <CardTitle>Enrollments</CardTitle>
                  <Button variant="outline" size="sm" onClick={exportEnrollments} data-testid="button-export-enrollments">
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name or email..."
                      value={enrollmentSearch}
                      onChange={(e) => setEnrollmentSearch(e.target.value)}
                      className="pl-10"
                      data-testid="input-enrollment-search"
                    />
                  </div>
                  <Select value={enrollmentClassFilter} onValueChange={setEnrollmentClassFilter}>
                    <SelectTrigger className="w-full sm:w-40" data-testid="select-enrollment-class">
                      <SelectValue placeholder="All Classes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      {(classes as any[])?.map((c: any) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {c.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={enrollmentStatusFilter} onValueChange={setEnrollmentStatusFilter}>
                    <SelectTrigger className="w-full sm:w-32" data-testid="select-enrollment-status">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="PAID">Paid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {enrollmentsLoading ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEnrollments.map((enrollment: any) => (
                        <TableRow key={enrollment.id} data-testid={`row-enrollment-${enrollment.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{enrollment.studentName}</div>
                              {enrollment.studentAge && (
                                <div className="text-sm text-muted-foreground">Age: {enrollment.studentAge}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{enrollment.class?.title || "-"}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{enrollment.guardianEmail || enrollment.participantEmail}</div>
                              {(enrollment.guardianPhone || enrollment.participantPhone) && (
                                <div className="text-muted-foreground">
                                  {enrollment.guardianPhone || enrollment.participantPhone}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={enrollment.status === "PAID" ? "default" : "secondary"}>
                              {enrollment.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(enrollment.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                      {filteredEnrollments.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                            No enrollments found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="enquiries">
            <Card>
              <CardHeader>
                <CardTitle>Enquiries</CardTitle>
              </CardHeader>
              <CardContent>
                {enquiriesLoading ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Interested In</TableHead>
                        <TableHead>Message</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(enquiries as any[])?.map((enquiry: any) => (
                        <TableRow key={enquiry.id} data-testid={`row-enquiry-${enquiry.id}`}>
                          <TableCell className="font-medium">{enquiry.name}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{enquiry.email}</div>
                              {enquiry.phone && (
                                <div className="text-muted-foreground">{enquiry.phone}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{enquiry.interestedCategory || "-"}</TableCell>
                          <TableCell className="max-w-xs">
                            <p className="truncate" title={enquiry.message}>{enquiry.message}</p>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                enquiry.status === "new"
                                  ? "destructive"
                                  : enquiry.status === "contacted"
                                  ? "secondary"
                                  : "default"
                              }
                            >
                              {enquiry.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {enquiry.status === "new" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateEnquiryMutation.mutate({ id: enquiry.id, status: "contacted" })}
                                  data-testid={`button-mark-contacted-${enquiry.id}`}
                                >
                                  Mark Contacted
                                </Button>
                              )}
                              {enquiry.status === "contacted" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateEnquiryMutation.mutate({ id: enquiry.id, status: "resolved" })}
                                  data-testid={`button-mark-resolved-${enquiry.id}`}
                                >
                                  Mark Resolved
                                </Button>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{formatDate(enquiry.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                      {(!enquiries || (enquiries as any[]).length === 0) && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground">
                            No enquiries yet
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <CardTitle>Payments</CardTitle>
                  <Button variant="outline" size="sm" onClick={exportPayments} data-testid="button-export-payments">
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {paymentsLoading ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Stripe Session ID</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(payments as any[])?.map((payment: any) => (
                        <TableRow key={payment.id} data-testid={`row-payment-${payment.id}`}>
                          <TableCell>{payment.enrollment?.studentName || "-"}</TableCell>
                          <TableCell>{payment.enrollment?.class?.title || "-"}</TableCell>
                          <TableCell className="font-medium">
                            {formatPrice(payment.amountCents)}
                          </TableCell>
                          <TableCell>
                            <Badge variant={payment.status === "succeeded" ? "default" : "secondary"}>
                              {payment.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs bg-muted px-1 py-0.5 rounded">
                              {payment.stripeSessionId ? payment.stripeSessionId.slice(0, 20) + "..." : "-"}
                            </code>
                          </TableCell>
                          <TableCell>{formatDate(payment.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                      {(!payments || (payments as any[]).length === 0) && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground">
                            No payments yet
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="classes">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <CardTitle>Manage Classes</CardTitle>
                  <Dialog open={classModalOpen} onOpenChange={(open) => {
                    setClassModalOpen(open);
                    if (!open) setEditingClass(null);
                  }}>
                    <DialogTrigger asChild>
                      <Button onClick={openNewClass} data-testid="button-add-class">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Class
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingClass ? "Edit Class" : "Create New Class"}</DialogTitle>
                      </DialogHeader>
                      <Form {...classForm}>
                        <form onSubmit={classForm.handleSubmit(handleClassSubmit)} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={classForm.control}
                              name="title"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Title</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Kids Dance (Ages 4-7)" {...field} data-testid="input-class-title" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={classForm.control}
                              name="slug"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Slug</FormLabel>
                                  <FormControl>
                                    <Input placeholder="kids-dance-4-7" {...field} data-testid="input-class-slug" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                              control={classForm.control}
                              name="category"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Category</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-class-category">
                                        <SelectValue placeholder="Select category" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="Kids">Kids</SelectItem>
                                      <SelectItem value="Teens">Teens</SelectItem>
                                      <SelectItem value="Adults">Adults</SelectItem>
                                      <SelectItem value="BollyX">BollyX</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={classForm.control}
                              name="level"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Level</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Beginner" {...field} data-testid="input-class-level" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={classForm.control}
                              name="priceCents"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Price (cents)</FormLabel>
                                  <FormControl>
                                    <Input type="number" placeholder="6000" {...field} data-testid="input-class-price" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                              control={classForm.control}
                              name="ageMin"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Min Age</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      placeholder="4"
                                      {...field}
                                      value={field.value ?? ""}
                                      onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                                      data-testid="input-class-age-min"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={classForm.control}
                              name="ageMax"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Max Age</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      placeholder="7"
                                      {...field}
                                      value={field.value ?? ""}
                                      onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                                      data-testid="input-class-age-max"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={classForm.control}
                              name="capacity"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Capacity</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      placeholder="15"
                                      {...field}
                                      value={field.value ?? ""}
                                      onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                                      data-testid="input-class-capacity"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={classForm.control}
                            name="scheduleText"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Schedule</FormLabel>
                                <FormControl>
                                  <Input placeholder="Saturdays 10:00 AM - 10:45 AM" {...field} data-testid="input-class-schedule" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={classForm.control}
                            name="locationText"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Location</FormLabel>
                                <FormControl>
                                  <Input placeholder="Melissa Community Center, Melissa, TX" {...field} data-testid="input-class-location" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={classForm.control}
                            name="description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder="Describe what students will learn..."
                                    className="min-h-24"
                                    {...field}
                                    data-testid="textarea-class-description"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={classForm.control}
                            name="active"
                            render={({ field }) => (
                              <FormItem className="flex items-center gap-3">
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    data-testid="switch-class-active"
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0">Active (visible on public pages)</FormLabel>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <DialogFooter>
                            <DialogClose asChild>
                              <Button type="button" variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button
                              type="submit"
                              disabled={createClassMutation.isPending || updateClassMutation.isPending}
                              data-testid="button-save-class"
                            >
                              {(createClassMutation.isPending || updateClassMutation.isPending)
                                ? "Saving..."
                                : editingClass
                                ? "Update Class"
                                : "Create Class"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {classesLoading ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Schedule</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(classes as any[])?.map((classItem: any) => (
                        <TableRow key={classItem.id} data-testid={`row-class-${classItem.id}`}>
                          <TableCell className="font-medium">{classItem.title}</TableCell>
                          <TableCell>{classItem.category}</TableCell>
                          <TableCell className="text-sm">{classItem.scheduleText}</TableCell>
                          <TableCell>{formatPrice(classItem.priceCents)}</TableCell>
                          <TableCell>
                            <Badge variant={classItem.active ? "default" : "secondary"}>
                              {classItem.active ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => openEditClass(classItem)}
                                data-testid={`button-edit-class-${classItem.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Dialog open={deleteClassId === classItem.id} onOpenChange={(open) => !open && setDeleteClassId(null)}>
                                <DialogTrigger asChild>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => setDeleteClassId(classItem.id)}
                                    data-testid={`button-delete-class-${classItem.id}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Delete Class</DialogTitle>
                                  </DialogHeader>
                                  <p className="text-muted-foreground">
                                    Are you sure you want to delete "{classItem.title}"? This action cannot be undone.
                                  </p>
                                  <DialogFooter>
                                    <DialogClose asChild>
                                      <Button variant="outline">Cancel</Button>
                                    </DialogClose>
                                    <Button
                                      variant="destructive"
                                      onClick={() => deleteClassMutation.mutate(classItem.id)}
                                      disabled={deleteClassMutation.isPending}
                                      data-testid="button-confirm-delete"
                                    >
                                      {deleteClassMutation.isPending ? "Deleting..." : "Delete"}
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
