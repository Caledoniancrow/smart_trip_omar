import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Itinerary board crashed:", error, info.componentStack);
  }

  handleReset() {
    this.props.onReset?.();
    this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section
        role="alert"
        className="mx-auto my-10 max-w-md animate-pop rounded-2xl border border-line bg-card p-6 text-center shadow-lg"
      >
        <h2 className="font-display text-2xl">Something went wrong on the board</h2>
        <p className="mt-2 text-muted">
          Your trip is still saved on this device. Try showing the board again.
        </p>
        <button
          type="button"
          onClick={this.handleReset}
          className="mt-5 min-h-11 rounded-xl bg-nile px-5 font-semibold text-on-nile hover:opacity-90"
        >
          Show the board again
        </button>
      </section>
    );
  }
}
