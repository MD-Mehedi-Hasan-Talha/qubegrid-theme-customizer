"use client";

import { CheckCircle2, ChevronDown, Clock, Mail, Phone } from "lucide-react";
import { Accordion } from "radix-ui";
import { memo, useId, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { cn } from "@/lib/utils";
import type {
  ContactSection as ContactData,
  FaqSection as FaqData,
} from "@/types/theme";
import { useStoreNavigation } from "../store-navigation";

export const FaqSection = memo(function FaqSection({
  section,
}: {
  section: FaqData;
}) {
  const first = section.items[0]?.id;
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 @2xl:px-8 @2xl:py-16">
      <h2 className="mb-6 text-2xl font-bold wrap-anywhere @2xl:text-3xl">
        {section.heading.trim() || "Frequently asked questions"}
      </h2>
      {section.items.length === 0 ? (
        <p className="text-sm text-neutral-500">No questions yet.</p>
      ) : (
        <Accordion.Root
          type="multiple"
          defaultValue={first ? [first] : []}
          className="divide-y divide-neutral-200 border-y border-neutral-200"
        >
          {section.items.map((item) => (
            <Accordion.Item key={item.id} value={item.id}>
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-4 text-left font-medium hover:text-store-primary-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-store-primary-ink">
                  <span className="wrap-anywhere">
                    {item.question || "Untitled question"}
                  </span>
                  <ChevronDown
                    className="size-5 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180"
                    aria-hidden
                  />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="overflow-hidden pb-4 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-neutral-600">
                {item.answer}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      )}
    </section>
  );
});

export const ContactSection = memo(function ContactSection({
  section,
}: {
  section: ContactData;
}) {
  const { mode } = useStoreNavigation();
  const { heading, email, phone, hours, showForm } = section;
  const isPublic = mode === "public";

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 @2xl:px-8 @2xl:py-16">
      <h2 className="mb-6 text-2xl font-bold wrap-anywhere @2xl:text-3xl">
        {heading.trim() || "Contact us"}
      </h2>
      <div className="grid gap-4 @2xl:grid-cols-3">
        {email.trim() && (
          <ContactCard
            icon={<Mail className="size-5" aria-hidden />}
            label="Email"
          >
            {isPublic ? (
              <a href={`mailto:${email}`} className="hover:underline">
                {email}
              </a>
            ) : (
              email
            )}
          </ContactCard>
        )}
        {phone.trim() && (
          <ContactCard
            icon={<Phone className="size-5" aria-hidden />}
            label="Phone"
          >
            {isPublic ? (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="hover:underline"
              >
                {phone}
              </a>
            ) : (
              phone
            )}
          </ContactCard>
        )}
        {hours.trim() && (
          <ContactCard
            icon={<Clock className="size-5" aria-hidden />}
            label="Opening hours"
          >
            {hours}
          </ContactCard>
        )}
      </div>
      {showForm && <ContactForm persist={isPublic} />}
    </section>
  );
});

function ContactCard({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-neutral-200 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-store-primary-soft text-store-primary-ink">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-neutral-500">{label}</p>
        <p className="font-medium wrap-anywhere">{children}</p>
      </div>
    </div>
  );
}

export const SUPPORT_MESSAGES_KEY = "qubegrid:support-messages";

export const ContactMessageSchema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  order: z
    .string()
    .trim()
    .max(20, "Order numbers are at most 20 characters.")
    .optional(),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters).")
    .max(1000, "Keep it under 1000 characters."),
});

type Fields = keyof z.infer<typeof ContactMessageSchema>;
type Errors = Partial<Record<Fields, string>>;

/**
 * A mock contact form: no backend and no network request. On the public site the
 * message is kept in localStorage so the demo visibly "worked"; in the editor
 * preview submitting only shows the success state.
 */
function ContactForm({ persist }: { persist: boolean }) {
  const formId = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    const parsed = ContactMessageSchema.safeParse({
      ...data,
      order: data.order || undefined,
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Fields;
        next[field] ??= issue.message;
      }
      setErrors(next);
      form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    if (persist) {
      try {
        const stored = JSON.parse(
          localStorage.getItem(SUPPORT_MESSAGES_KEY) ?? "[]",
        );
        const messages = Array.isArray(stored) ? stored : [];
        messages.push({ ...parsed.data, sentAt: new Date().toISOString() });
        localStorage.setItem(SUPPORT_MESSAGES_KEY, JSON.stringify(messages));
      } catch {
        // Storage is best-effort for a demo form; the success state still shows.
      }
    }
    setErrors({});
    setSent(true);
    form.reset();
  }

  if (sent) {
    return (
      <div
        className="mt-8 flex items-start gap-3 rounded-xl bg-store-primary-soft p-5"
        role="status"
      >
        <CheckCircle2
          className="size-6 shrink-0 text-store-primary-ink"
          aria-hidden
        />
        <div>
          <p className="font-semibold">
            Thanks, we&apos;ll reply within 24 hours.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-1 text-sm font-medium text-store-primary-ink hover:underline"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-8 grid gap-4 rounded-xl border border-neutral-200 p-5 @2xl:grid-cols-2"
      aria-labelledby={`${formId}-title`}
    >
      <h3
        id={`${formId}-title`}
        className="text-lg font-semibold @2xl:col-span-2"
      >
        Send us a message
      </h3>
      <FormField id={formId} name="name" label="Name" error={errors.name} />
      <FormField
        id={formId}
        name="email"
        label="Email"
        type="email"
        error={errors.email}
      />
      <FormField
        id={formId}
        name="order"
        label="Order number (optional)"
        error={errors.order}
        className="@2xl:col-span-2"
      />
      <FormField
        id={formId}
        name="message"
        label="Message"
        multiline
        error={errors.message}
        className="@2xl:col-span-2"
      />
      <div className="@2xl:col-span-2">
        <button
          type="submit"
          className="rounded-full bg-store-primary px-6 py-3 text-sm font-semibold text-store-on-primary transition hover:brightness-110"
        >
          Send message
        </button>
      </div>
    </form>
  );
}

function FormField({
  id,
  name,
  label,
  type = "text",
  multiline,
  error,
  className,
}: {
  id: string;
  name: Fields;
  label: string;
  type?: string;
  multiline?: boolean;
  error?: string;
  className?: string;
}) {
  const inputId = `${id}-${name}`;
  const errorId = `${inputId}-error`;
  const shared = {
    id: inputId,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: cn(
      "w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-store-primary-ink/40",
      error ? "border-red-600" : "border-neutral-300",
    ),
  };
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea rows={4} {...shared} />
      ) : (
        <input type={type} {...shared} />
      )}
      {error && (
        <p id={errorId} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
