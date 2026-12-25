import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { authApi } from '../../api/auth.api';
import { apiErrorMessage } from '../../utils/apiErrorMessage';
import Button from '../common/Button';
import GoogleSignInButton from '../auth/GoogleSignInButton';

export default function PasswordSetup({ email }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState(null);
  const [credential, setCredential] = useState();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    authApi.passwordSetupStatus()
      .then((result) => { if (active) setStatus(result); })
      .catch(() => { if (active) setError(t('profile:setupFailed')); });
    return () => { active = false; };
  }, [t]);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = form.elements.password.value;
    if (password !== form.elements.confirmation.value) {
      setError(t('auth:theReEnteredPasswordDoesNotMatch'));
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError(t('profile:passwordLength'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await authApi.setupPassword(password, credential);
      form.reset();
      setCredential(undefined);
      setSaved(true);
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        setCredential(undefined);
        setStatus({ available: true, confirmGoogle: true });
        setError(credential ? t('auth:googleLoginFailed') : '');
      } else {
        setError(apiErrorMessage(err, t('profile:setupFailed')));
      }
    } finally { setBusy(false); }
  }

  if (saved) return <p className="catalog-card p-5" role="status">{t('profile:passwordReady', { email })}</p>;
  if (!status?.available) return error ? <p role="alert">{error}</p> : null;

  return (
    <section className="catalog-card flex flex-col gap-3 p-5">
      <h2 className="font-display text-lg font-semibold">{t('profile:setPassword')}</h2>
      <p className="break-words text-sm text-text-secondary">{t('profile:passwordHelp', { email })}</p>
      {status.confirmGoogle && !credential ? (
        <>
          <p className="text-sm">{t('profile:confirmGoogle')}</p>
          <GoogleSignInButton onCredential={(token) => { setCredential(token); setError(''); }} />
        </>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <input hidden readOnly autoComplete="username" name="username" value={email} />
          <p className="text-xs text-text-secondary">{t('profile:passwordLength')}</p>
          {['password', 'confirmation'].map((name) => (
            <label key={name} className="text-sm">
              {name === 'password' ? t('auth:newPassword') : t('auth:reEnterThePassword')}
              <input name={name} type="password" autoComplete="new-password" required
                minLength={8} maxLength={72} disabled={busy}
                className="mt-1 block w-full rounded-card border border-border bg-surface p-2" />
            </label>
          ))}
          <Button type="submit" loading={busy}>{t('profile:setPassword')}</Button>
        </form>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </section>
  );
}
