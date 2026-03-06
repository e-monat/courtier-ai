# ARCHITECTURE.md

# System Architecture

This document explains the technical architecture of the AI Real Estate Lead Automation SaaS.

---

# High Level Architecture

Client Message
↓
Lead Capture
↓
Database
↓
AI Processing
↓
Lead Scoring
↓
Automated Response
↓
Agent Notification
↓
Follow-Up Automation

---

# Infrastructure

Frontend

Next.js

Backend

Next.js API routes

Database

Supabase (PostgreSQL)

Authentication

Supabase Auth

AI

OpenAI API

Notifications

Resend (email)

Future

Twilio (SMS)

Deployment

Vercel

---

# Data Flow

Step 1

Lead enters system through form or webhook.

Step 2

Lead saved to database.

Step 3

AI processes message.

AI extracts:

- language
- buyer/seller
- budget
- timeline
- location
- pre-approval

Step 4

Lead scored.

Step 5

System sends automatic response.

Step 6

Agent notified if lead is hot.

Step 7

Follow-up automation triggered if no response.

---

# Database Structure

organizations

Represents real estate teams.

profiles

Authenticated users.

leads

Stores all lead information.

messages

Conversation history.

---

# Folder Structure

/app

Next.js app router pages.

/components

UI components.

/lib

External service clients.

openai.ts  
supabase.ts  
email.ts

/api

Backend endpoints.

leads  
qualification  
responses

---

# Security

Use Supabase Row Level Security.

Every query must include org_id.

API keys stored in environment variables.

Never expose secrets to frontend.

---

# Scaling Strategy

The architecture is designed for SaaS scaling.

Each agent belongs to an organization.

Organizations are isolated through RLS.

This allows thousands of agents to use the same platform safely.

---

# Future Architecture Improvements

Instagram Messaging API

SMS notifications

Calendar integration

Analytics dashboard

CRM integrations