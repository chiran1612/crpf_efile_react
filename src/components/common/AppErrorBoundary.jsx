import { Component } from "react";
import { HINTS } from "../../constants/messages";

/**
 * Catches errors thrown while rendering. Without it, one broken screen
 * would blank the whole app. Errors in event handlers and async code
 * are not caught here; those are guarded in their own code.
 */
export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("[AppErrorBoundary]", error, info?.componentStack);
  }

  handleRetry() {
    this.setState({ hasError: false });
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div role="alert" style={{ padding: 24, maxWidth: 560, margin: "40px auto", textAlign: "center" }}>
        <h2 style={{ marginBottom: 8 }}>{HINTS.COMMON.ERROR_BOUNDARY_TITLE}</h2>
        <p style={{ marginBottom: 16 }}>
          {HINTS.COMMON.ERROR_BOUNDARY_BODY}
        </p>
        <button type="button" onClick={this.handleRetry} style={{ padding: "8px 16px", cursor: "pointer" }}>
          {HINTS.COMMON.ERROR_BOUNDARY_RETRY}
        </button>
      </div>
    );
  }
}
