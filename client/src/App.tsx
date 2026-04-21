import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import CreateAgent from "./pages/CreateAgent";
import AgentDetail from "./pages/AgentDetail";
import AgentSettings from "./pages/AgentSettings";
import KnowledgeBase from "./pages/KnowledgeBase";
import ConversationHistory from "./pages/ConversationHistory";
import FacebookPages from "./pages/FacebookPages";
import FacebookOAuth from "./pages/FacebookOAuth";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/agents/create" component={CreateAgent} />
      <Route path="/agents/:id/settings" component={AgentSettings} />
      <Route path="/agents/:id/knowledge" component={KnowledgeBase} />
      <Route path="/agents/:id/history" component={ConversationHistory} />
      <Route path="/agents/:id/facebook/oauth" component={FacebookOAuth} />
      <Route path="/agents/:id/facebook" component={FacebookPages} />
      <Route path="/agents/:id" component={AgentDetail} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
