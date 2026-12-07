
import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Application Error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center p-6">
          <h1 className="text-3xl font-bold text-red-600">
            Oops! Something went wrong.
          </h1>

          <p className="mt-3 text-gray-600">
            An unexpected error occurred. Please refresh the page and try again.
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 px-5 py-2 bg-blue-600 text-white rounded-lg"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
