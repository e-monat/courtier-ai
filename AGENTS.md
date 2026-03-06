# AGENTS.md

## Purpose

This file provides instructions and context for AI coding agents (Codex, etc.) working on this repository.

The project is a SaaS platform designed to help real estate agents automatically manage leads using AI.

Agents must prioritize:

- simplicity
- automation
- maintainable architecture
- multi-tenant safety

---

# Core System Goal

Automatically capture, qualify, and manage real estate leads coming from:

- forms
- Instagram messages (future)
- SMS
- email

The system should:

1. Capture the lead
2. Detect language (French or English)
3. Qualify the lead using AI
4. Score the lead (Hot/Warm/Cold)
5. Respond automatically
6. Notify the agent if necessary
7. Follow up automatically

---

# Tech Stack

Frontend
- Next.js
- React
- TailwindCSS

Backend
- Next.js API routes

Database
- Supabase (PostgreSQL)

Auth
- Supabase Auth

AI
- OpenAI API

Notifications
- Resend (email)
- Twilio (future SMS)

Deployment
- Vercel

---

# Multi-Tenant Rules

The system supports multiple organizations.

Every record must include:

org_id

Queries must always filter by org_id.

Row Level Security (RLS) must be used.

Agents must never see data from another organization.

---

# Code Guidelines

Agents generating code must:

- avoid unnecessary complexity
- keep functions small
- separate services from routes
- write modular code
- prefer server actions or API routes
- document complex logic

---

# API Routes

POST /api/leads

Create new lead.

POST /api/leads/{id}/qualify

Run AI lead qualification.

POST /api/leads/{id}/reply

Generate automated response.

GET /api/leads

Return leads for dashboard.

---

# AI Responsibilities

AI must:

- detect language
- extract structured lead information
- generate conversational replies
- summarize lead information

---

# Lead Scoring

Hot

- timeline < 60 days
- pre-approved

Warm

- timeline 2–6 months
- financing in progress

Cold

- browsing
- no financing

---

# MVP Scope

The MVP must include:

- lead capture
- AI qualification
- lead scoring
- dashboard
- notifications
- automated follow-ups

Instagram integration is phase 2.