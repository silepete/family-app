import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider } from "@/lib/store";
import { Layout } from "@/components/layout/Layout";
import Home from "@/pages/home";
import Feed from "@/pages/feed";
import Profile from "@/pages/profile";
import Requests from "@/pages/requests";
import Family from "@/pages/family";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/feed" component={Feed} />
        <Route path="/profile/:id" component={Profile} />
        <Route path="/family" component={Family} />
        <Route path="/requests" component={Requests} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <Router />
        <Toaster />
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
