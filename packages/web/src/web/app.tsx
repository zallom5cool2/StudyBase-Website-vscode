import { Route, Switch } from "wouter";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Provider } from "./components/provider";
import { Layout } from "./components/layout";
import { PinGate } from "./components/pin-gate";
import HomePage from "./pages/index";
import DashboardPage from "./pages/dashboard";
import CalendarPage from "./pages/calendar";
import NotesPage from "./pages/notes";
import ArchivePage from "./pages/archive";
import NexusPage from "./pages/nexus";
import PlannerPage from "./pages/planner";
import BalancePage from "./pages/balance";
import ResourcesPage from "./pages/resources";

function App() {
  return (
    <Provider>
      <PinGate>
      <Layout>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/dashboard" component={DashboardPage} />
          <Route path="/calendar" component={CalendarPage} />
          <Route path="/planner" component={PlannerPage} />
          <Route path="/notes" component={NotesPage} />
          <Route path="/archive" component={ArchivePage} />
          <Route path="/nexus" component={NexusPage} />
          <Route path="/balance" component={BalancePage} />
          <Route path="/resources" component={ResourcesPage} />
        </Switch>
      </Layout>
      </PinGate>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
