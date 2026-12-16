import { z } from "zod";

export const VOLUNTEER_INTERESTS = [
  "liturgy",
  "choir",
  "teaching",
  "youth",
  "hospitality",
  "cleaning",
  "events",
  "charity",
  "admin",
] as const;

const name = z.string().trim().min(2).max(120);
const email = z.string().trim().max(255).email();
// "website" is a hidden trap field a person leaves empty.
const trap = z.string().max(200).default("");

export const membershipSchema = z.object({
  full_name: name,
  email,
  phone: z.string().trim().min(5).max(40),
  application: z.string().trim().min(10).max(3000),
  website: trap,
});

export const volunteerSchema = z.object({
  full_name: name,
  email,
  phone: z.string().trim().max(40).default(""),
  interests: z.array(z.enum(VOLUNTEER_INTERESTS)).min(1).max(VOLUNTEER_INTERESTS.length),
  availability: z.string().trim().min(2).max(500),
  skills: z.string().trim().max(2000).default(""),
  website: trap,
});

export const contactSchema = z.object({
  name,
  email,
  subject: z.string().trim().max(200).default(""),
  message: z.string().trim().min(5).max(3000),
  website: trap,
});

export type MembershipInput = z.input<typeof membershipSchema>;
export type VolunteerInput = z.input<typeof volunteerSchema>;
export type ContactInput = z.input<typeof contactSchema>;

export const EVENT_CATEGORIES = ["celebration", "gathering", "community"] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];
export const SUBMISSION_STATUSES = ["pending", "approved", "declined", "handled"] as const;
