"use client";

import { FormEvent, useEffect, useState } from "react";

type Props = {
  params: Promise<{ orgPublicKey: string }>;
};

export default function LeadCapturePage({ params }: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [orgPublicKey, setOrgPublicKey] = useState("");

  useEffect(() => {
    params.then((p) => setOrgPublicKey(p.orgPublicKey));
  }, [params]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      orgPublicKey,
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      message: String(formData.get("message") ?? ""),
      source: "form",
    };

    const response = await fetch("/api/leads/public", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setStatus("error");
      setMessage(data?.error ?? "Unable to submit your request.");
      return;
    }

    setStatus("success");
    setMessage("Thanks, your message has been sent.");
    form.reset();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-6">
      <h1 className="mb-2 text-2xl font-semibold">Contact an Agent</h1>
      <p className="mb-6 text-sm text-zinc-600">
        Leave your information and we will follow up quickly.
      </p>
      <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-zinc-200 p-5">
        <div className="space-y-1">
          <label htmlFor="fullName" className="text-sm font-medium">
            Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-700"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-700"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="phone" className="text-sm font-medium">
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-700"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="message" className="text-sm font-medium">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-700"
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading" || !orgPublicKey}
          className="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "loading" ? "Sending..." : "Send"}
        </button>
      </form>
      {status === "success" ? (
        <p className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}
      {status === "error" ? (
        <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {message}
        </p>
      ) : null}
    </main>
  );
}
