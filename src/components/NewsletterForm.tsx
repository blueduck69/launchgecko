import { useId, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { isValidEmail } from '../lib/format';

export function NewsletterForm() {
  const inputId = useId();
  const messageId = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address, like you@studio.com.');
      return;
    }
    setError('');
    setSubscribed(true);
  };

  if (subscribed) {
    return (
      <div className="newsletter-success" role="status">
        <CheckCircle2 size={26} strokeWidth={2.4} aria-hidden="true" />
        <div>
          <strong>You are on the list.</strong>
          <p>This is a prototype, so no email was sent or stored. The real dispatch arrives in Phase 2.</p>
        </div>
        <button
          type="button"
          className="newsletter-reset"
          onClick={() => {
            setSubscribed(false);
            setEmail('');
          }}
        >
          Use another email
        </button>
      </div>
    );
  }

  return (
    <form className="newsletter-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="newsletter-form__row">
        <span className="newsletter-form__icon" aria-hidden="true">
          <Mail size={17} strokeWidth={2.4} />
        </span>
        <input
          id={inputId}
          type="email"
          className="input newsletter-form__input"
          placeholder="you@studio.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError('');
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? messageId : undefined}
          autoComplete="email"
        />
      </div>
      {error && (
        <p className="field-error" id={messageId} role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn--yellow btn--full">
        Join the Friday dispatch
      </button>
    </form>
  );
}
