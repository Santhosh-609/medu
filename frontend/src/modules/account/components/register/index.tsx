"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"

import { Button } from "@/components/ui"
import { ACCOUNT_COPY } from "@/lib/account"
import Input from "@modules/common/components/input"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"
import { STORE_NAME } from "@/lib/util/site"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

function RegisterSubmit() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      variant="primary"
      size="block"
      shape="pill"
      disabled={pending}
      data-testid="register-button"
      className="mt-6"
    >
      {pending ? ACCOUNT_COPY.joining : ACCOUNT_COPY.join}
    </Button>
  )
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div className="flex w-full flex-col items-center" data-testid="register-page">
      <h1 className="text-center font-display text-2xl font-bold tracking-tight text-ink">
        {ACCOUNT_COPY.becomeMember} {STORE_NAME}
      </h1>
      <p className="mb-4 mt-2 text-center text-sm text-ink-2">{ACCOUNT_COPY.registerIntro}</p>
      {message?.state === "verification_required" && (
        <div
          className="mb-4 w-full rounded-field border border-blue/20 bg-blue-tint p-4 text-center text-sm text-ink-2"
          data-testid="register-verification-message"
        >
          {ACCOUNT_COPY.verificationSent} <strong className="text-ink">{message.email}</strong>.{" "}
          {ACCOUNT_COPY.verificationAction}
        </div>
      )}
      <form className="flex w-full flex-col" action={formAction}>
        <div className="flex w-full flex-col gap-y-2">
          <Input
            label="First name"
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label="Last name"
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label="Password"
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />
        <span className="mt-6 text-center text-sm text-ink-2">
          {ACCOUNT_COPY.registerAgreement}{" "}
          <LocalizedClientLink
            href={ACCOUNT_COPY.privacyHref}
            className="font-semibold text-blue hover:underline"
          >
            {ACCOUNT_COPY.privacyPolicy}
          </LocalizedClientLink>{" "}
          and{" "}
          <LocalizedClientLink
            href={ACCOUNT_COPY.termsHref}
            className="font-semibold text-blue hover:underline"
          >
            {ACCOUNT_COPY.termsOfUse}
          </LocalizedClientLink>
          .
        </span>
        <RegisterSubmit />
      </form>
      <span className="mt-6 text-center text-sm text-ink-2">
        {ACCOUNT_COPY.alreadyAMember}{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="font-semibold text-blue hover:underline"
        >
          {ACCOUNT_COPY.signIn}
        </button>
      </span>
    </div>
  )
}

export default Register
