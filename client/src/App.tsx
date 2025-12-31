import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import Home from "@/pages/home";
import About from "@/pages/about";
import Classes from "@/pages/classes";
import ClassDetail from "@/pages/class-detail";
import Contact from "@/pages/contact";
import Enroll from "@/pages/enroll";
import FAQ from "@/pages/faq";
import EnrollmentSuccess from "@/pages/enrollment-success";
import EnrollmentCancel from "@/pages/enrollment-cancel";
import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import NotFound from "@/pages/not-found";

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <PublicLayout><Home /></PublicLayout>
      </Route>
      <Route path="/about">
        <PublicLayout><About /></PublicLayout>
      </Route>
      <Route path="/classes">
        <PublicLayout><Classes /></PublicLayout>
      </Route>
      <Route path="/classes/:slug">
        <PublicLayout><ClassDetail /></PublicLayout>
      </Route>
      <Route path="/enroll/:classId">
        <PublicLayout><Enroll /></PublicLayout>
      </Route>
      <Route path="/contact">
        <PublicLayout><Contact /></PublicLayout>
      </Route>
      <Route path="/faq">
        <PublicLayout><FAQ /></PublicLayout>
      </Route>
      <Route path="/enrollment-success">
        <PublicLayout><EnrollmentSuccess /></PublicLayout>
      </Route>
      <Route path="/enrollment-cancel">
        <PublicLayout><EnrollmentCancel /></PublicLayout>
      </Route>
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route>
        <PublicLayout><NotFound /></PublicLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
