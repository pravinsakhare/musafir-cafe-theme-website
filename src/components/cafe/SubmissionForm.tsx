import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitMessage } from "@/features/cafe/submissions.functions";
import { submissionSchema, type Submission } from "@/features/cafe/validation";

type Errors = Partial<Record<keyof Submission, string>>;
export function SubmissionForm({ kind }: { kind: Submission["kind"] }) {
  const submit = useServerFn(submitMessage);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const parsed = submissionSchema.safeParse({ ...values, kind, title: values["title"] ?? "" });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Submission;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const response = await submit({ data: parsed.data });
      setResult(response);
      if (response.success) form.reset();
    } catch {
      setResult({
        success: false,
        message: "We couldn’t send your message. Please check your details and try again.",
      });
    } finally {
      setPending(false);
    }
  }
  const isStory = kind === "story";
  return (
    <form className="cafe-form" onSubmit={handleSubmit} noValidate>
      <input
        type="text"
        name="website"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <label>
        Your name
        <Input name="name" maxLength={100} autoComplete="name" aria-invalid={!!errors.name} />
        {errors.name && <span className="error-text">{errors.name}</span>}
      </label>
      <label>
        Email address
        <Input
          name="email"
          type="email"
          maxLength={255}
          autoComplete="email"
          aria-invalid={!!errors.email}
        />
        {errors.email && <span className="error-text">{errors.email}</span>}
      </label>
      <label>
        {isStory ? "Story title" : "Subject (optional)"}
        <Input name="title" maxLength={160} aria-invalid={!!errors.title} />
        {errors.title && <span className="error-text">{errors.title}</span>}
      </label>
      <label>
        {isStory ? "Your story" : "Your message"}
        <Textarea name="message" maxLength={3000} aria-invalid={!!errors.message} />
        {errors.message && <span className="error-text">{errors.message}</span>}
      </label>
      {result && (
        <div className="form-status" role="status">
          <span className={result.success ? "" : "error-text"}>{result.message}</span>
        </div>
      )}
      <Button type="submit" variant="cafe" size="lg" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <Send />}
        {pending ? "Sending…" : isStory ? "Share your story" : "Send enquiry"}
      </Button>
    </form>
  );
}
