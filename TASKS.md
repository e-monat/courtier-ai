# TASKS.md

This document defines the development roadmap for the AI Real Estate Lead Response Engine.

Tasks must be completed in the listed order.

Each ticket represents a feature or technical task required for the MVP.

Agents working on this project should complete tickets sequentially unless otherwise specified.

---

# Phase 1 — Project Setup

## TICKET-001
Setup Next.js project

Tasks
- create Next.js project
- configure TypeScript
- install TailwindCSS
- create base folder structure

Deliverable
Running Next.js app.

---

## TICKET-002
Configure Supabase

Tasks
- create Supabase project
- configure environment variables
- connect Supabase client to project

Deliverable
App successfully connects to database.

---

# Phase 2 — Authentication

## TICKET-003
Implement authentication

Tasks
- integrate Supabase Auth
- implement login page
- implement signup page
- protect dashboard routes

Deliverable
Users can create accounts and log in.

---

# Phase 3 — Database

## TICKET-004
Create database schema

Tables required

organizations
profiles
leads
messages

Tasks
- create SQL schema
- apply migrations
- verify database connection

Deliverable
Database tables created and accessible.

---

## TICKET-005
Implement Row Level Security

Tasks
- add org_id to relevant tables
- create RLS policies
- ensure users only access their own organization data

Deliverable
Multi-tenant security working.

---

# Phase 4 — Lead Capture

## TICKET-006
Create lead capture API

Endpoint

POST /api/leads

Tasks
- validate request body
- insert lead into database
- store raw message

Deliverable
Lead successfully saved to database.

---

## TICKET-007
Create lead capture form

Tasks
- create public form page
- collect name
- collect contact
- collect message

Deliverable
Form submits lead to API.

---

# Phase 5 — AI Qualification

## TICKET-008
Implement AI language detection

Tasks
- send message to OpenAI
- detect language
- store language in database

Deliverable
Lead language stored as fr or en.

---

## TICKET-009
Implement AI lead qualification

AI should extract

lead type  
budget  
area  
timeline  
preapproval

Tasks
- create OpenAI prompt
- parse structured response
- update lead record

Deliverable
Leads automatically qualified.

---

# Phase 6 — Lead Scoring

## TICKET-010
Implement lead scoring logic

Rules

HOT
timeline < 60 days and preapproved

WARM
timeline 2–6 months

COLD
no financing or browsing

Tasks
- create scoring function
- update lead score field

Deliverable
Each lead receives a score.

---

# Phase 7 — Dashboard

## TICKET-011
Create dashboard UI

Pages

Dashboard  
Leads list  
Lead details

Tasks
- display lead table
- display lead score
- display lead information

Deliverable
Agent can view leads.

---

# Phase 8 — Messaging

## TICKET-012
Implement automated replies

Tasks
- generate AI response
- match client language
- store outgoing message

Deliverable
System generates replies.

---

# Phase 9 — Notifications

## TICKET-013
Agent notifications

Tasks
- send email when lead is HOT
- include lead summary

Deliverable
Agent notified of important leads.

---

# Phase 10 — Follow-ups

## TICKET-014
Follow-up automation

Schedule

Day 1  
Day 3  
Day 7

Tasks
- implement scheduled job
- generate follow-up message
- send follow-up

Deliverable
Leads receive automated follow-ups.

---

# Phase 11 — Deployment

## TICKET-015
Deploy application

Tasks
- deploy to Vercel
- configure environment variables
- test production deployment

Deliverable
Live working application.

---

# Definition of Done

A ticket is considered complete when:

- code compiles
- functionality works
- database updates correctly
- no runtime errors occur

---

# End of File