import React from "react";
import { Switch, Route, Router } from "react-router";
import { ToastContainer } from "react-toastify";
import { AuthContextProvider } from "context";
import { history } from "components/History";
import { ClientRoutes, AdminRoutes } from "routes";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "", info: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unknown error" };
  }
  componentDidCatch(error, info) {
    console.error("ErrorBoundary caught:", error, info?.componentStack);
    this.setState({ info: info?.componentStack || "" });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
          <h2>Something went wrong</h2>
          <p style={{ color: "#c00" }}>{this.state.message}</p>
          {this.state.info && (
            <pre style={{ whiteSpace: "pre-wrap", fontSize: 12, color: "#666" }}>
              {this.state.info}
            </pre>
          )}
          <a href="/">Go to home page</a>
        </div>
      );
    }
    return this.props.children;
  }
}

const track = (name) => {
  if (typeof window !== "undefined") {
    window.__rc = window.__rc || {};
    window.__rc[name] = (window.__rc[name] || 0) + 1;
    if (window.__rc[name] > 15) {
      console.error(`LOOP: ${name} rendered ${window.__rc[name]} times`, new Error().stack);
    }
  }
};

function App() {
  track("App");
  return (
    <ErrorBoundary>
    <AuthContextProvider>
      <Router history={history}>
        <Switch>
          <Route path="/manage" component={AdminRoutes} />
          <Route path="/" component={ClientRoutes} />
        </Switch>
      </Router>
      <ToastContainer />
    </AuthContextProvider>
    </ErrorBoundary>
  );
}

export default App;
