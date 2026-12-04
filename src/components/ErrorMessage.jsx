/** Shows an ApiError's message (the backend's `detail`) and field errors, if any. */
export default function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <div className="error" role="alert">
      <p>{error.message}</p>
      {error.errors?.length > 0 && (
        <ul>
          {error.errors.map((e) => (
            <li key={`${e.field}-${e.message}`}>
              {e.field}: {e.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
