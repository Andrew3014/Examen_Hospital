import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '2rem', fontFamily: 'system-ui', maxWidth: '40rem', margin: '0 auto' }}>
          <h1 style={{ color: '#b91c1c' }}>Error en la aplicación</h1>
          <p>La interfaz no pudo cargarse. Revise la consola del navegador (F12).</p>
          <pre
            style={{
              marginTop: '1rem',
              padding: '1rem',
              background: '#f1f5f9',
              borderRadius: '8px',
              overflow: 'auto',
              fontSize: '0.85rem',
            }}
          >
            {String(this.state.error?.message || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
