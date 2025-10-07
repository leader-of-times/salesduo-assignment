export default function Home() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>🤖 AI Meeting Minutes Extractor</h1>
      <p>API is running! Use the following endpoint:</p>
      <code style={{ 
        background: '#f4f4f4', 
        padding: '0.5rem', 
        borderRadius: '4px',
        display: 'block',
        marginTop: '1rem'
      }}>
        POST /api/process-meeting
      </code>
      <p style={{ marginTop: '1rem', color: '#666' }}>
        See README.md for usage examples.
      </p>
    </div>
  );
}
