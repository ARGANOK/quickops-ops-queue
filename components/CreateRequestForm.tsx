"use client";

import { useState } from "react";

import { CreateRequestSchema } from "@/lib/validations/request";
import type { ApiResponse, RequestItem } from "@/lib/types";

interface CreateRequestFormProps {
  onRequestCreated: () => void | Promise<void>;
}

export default function CreateRequestForm({
  onRequestCreated,
}: CreateRequestFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("2");
  const [skill, setSkill] = useState("api");
  const [effortPoints, setEffortPoints] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validation = CreateRequestSchema.safeParse({
      title,
      priority: Number(priority),
      skill,
      effortPoints: Number(effortPoints),
    });

    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ??
          "Please check the form fields."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const result: ApiResponse<RequestItem> = await response.json();

      if (!response.ok || !result.success) {
        setError(result.error || "Unable to create request.");
        return;
      }

      setTitle("");
      setPriority("2");
      setSkill("api");
      setEffortPoints("1");
      setSuccess("Request created successfully.");
      await onRequestCreated();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
      <h3 className="font-semibold text-foreground">Create Request</h3>
      <p className="mb-4 mt-1 text-sm text-[var(--muted)]">
        Add a new task to the request queue.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="request-title"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Request title
          </label>
          <input
            id="request-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            required
            placeholder="Enter request title"
            className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div>
          <label
            htmlFor="request-priority"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Priority
          </label>
          <select
            id="request-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          >
            <option value="1">High</option>
            <option value="2">Medium</option>
            <option value="3">Low</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="request-skill"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Required skill
          </label>
          <select
            id="request-skill"
            value={skill}
            onChange={(event) => setSkill(event.target.value)}
            className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          >
            <option value="api">API</option>
            <option value="ui">UI</option>
            <option value="data">Data</option>
            <option value="security">Security</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="request-effort"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Effort points
          </label>
          <select
            id="request-effort"
            value={effortPoints}
            onChange={(event) => setEffortPoints(event.target.value)}
            className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          >
            <option value="1">1 point</option>
            <option value="2">2 points</option>
            <option value="3">3 points</option>
            <option value="4">4 points</option>
            <option value="5">5 points</option>
          </select>
        </div>

        {error && (
          <p role="alert" className="text-sm text-[var(--danger)]">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="text-sm text-[var(--success)]">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create Request"}
        </button>
      </form>
    </div>
  );
}
