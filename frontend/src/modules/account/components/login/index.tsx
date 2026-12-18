import { useActionState } from "react"
import { useFormStatus } from "react-dom"

import { Button } from "@/components/ui"
import { ACCOUNT_COPY } from "@/lib/account"
import { login } from "@lib/data/customer"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import Input from "@modules/common/components/input"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

function LoginSubmit() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      variant="primary"
      size="block"
      shape="pill"
      disabled={pending}
      data-testid="sign-in-button"
      className="mt-6"
    >
      {pending ? ACCOUNT_COPY.signingIn : ACCOUNT_COPY.signIn}
    </Button>
  )
}

const Login = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(login, null)

  return (
    <div className="flex w-full flex-col items-center" data-testid="login-page">
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
        {ACCOUNT_COPY.welcomeBack}
      </h1>
      <p className="mb-8 mt-2 text-center text-sm text-ink-2">{ACCOUNT_COPY.signInIntro}</p>
      {message?.state === "verification_required" && (
        <div
          className="mb-6 w-full rounded-field border border-blue/20 bg-blue-tint p-4 text-center text-sm text-ink-2"
          data-testid="login-verification-message"
        >
          {ACCOUNT_COPY.verificationSent} <strong className="text-ink">{message.email}</strong>.{" "}
          {ACCOUNT_COPY.verificationAction}
        </div>
      )}
      <form className="w-full" action={formAction}>
        <div className="flex w-full flex-col gap-y-2">
          <Input
            label="Email"
            name="email"
            type="email"
            title="Enter a valid email address."
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="login-error-message"
        />
        <LoginSubmit />
      </form>
      <span className="mt-6 text-center text-sm text-ink-2">
        {ACCOUNT_COPY.notAMember}{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="font-semibold text-blue hover:underline"
          data-testid="register-button"
        >
          {ACCOUNT_COPY.joinUs}
        </button>
        .
      </span>
    </div>
  )
}

export default Login
