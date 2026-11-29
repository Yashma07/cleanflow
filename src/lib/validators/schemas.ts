import { z } from "zod";

export const UserRoleEnum = z.enum(["PUBLIC_USER", "VOLUNTEER", "ADMIN"]);
export const AvailabilityEnum = z.enum(["WEEKDAYS", "WEEKENDS", "FLEXIBLE"]);
export const WasteTypeEnum = z.enum(["PLASTIC", "INDUSTRIAL", "SEWAGE", "MIXED", "OTHER"]);
export const SeverityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export const ReportStatusEnum = z.enum([
  "PENDING",
  "VERIFIED",
  "SCHEDULED",
  "CLEANED",
  "REJECTED",
]);
export const EventStatusEnum = z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]);
export const AttendanceStatusEnum = z.enum([
  "REGISTERED",
  "ATTENDED",
  "NO_SHOW",
  "CANCELLED",
]);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long"),
  accountType: z.enum(["PUBLIC_USER", "VOLUNTEER"]).default("VOLUNTEER"),
  city: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(25).optional(),
  availability: AvailabilityEnum.default("WEEKENDS"),
  skills: z.string().trim().max(200).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  city: z.string().trim().min(2, "City is required").max(80),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
  skills: z.string().trim().max(200).optional().or(z.literal("")),
  availability: AvailabilityEnum,
});

export const reportCreateSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120),
  description: z
    .string()
    .trim()
    .min(15, "Please describe the pollution issue in at least 15 characters")
    .max(1500),
  riverName: z.string().trim().min(2, "River or waterway name is required").max(100),
  locationLabel: z
    .string()
    .trim()
    .min(3, "Landmark or riverbank location is required")
    .max(160),
  latitude: z.coerce.number().min(-90, "Invalid latitude").max(90, "Invalid latitude"),
  longitude: z.coerce.number().min(-180, "Invalid longitude").max(180, "Invalid longitude"),
  wasteType: WasteTypeEnum,
  severity: SeverityEnum,
  reporterName: z.string().trim().max(80).optional().or(z.literal("")),
  reporterEmail: z
    .string()
    .trim()
    .email("Invalid contact email")
    .optional()
    .or(z.literal("")),
});

export const reportAdminUpdateSchema = z.object({
  status: ReportStatusEnum,
  rejectionReason: z.string().trim().max(400).optional().or(z.literal("")),
});

export const eventCreateSchema = z.object({
  title: z.string().trim().min(5, "Event title must be at least 5 characters").max(120),
  description: z
    .string()
    .trim()
    .min(15, "Please provide event instructions and goals")
    .max(2000),
  riverName: z.string().trim().min(2, "River name is required").max(100),
  meetingPoint: z.string().trim().min(3, "Meeting point is required").max(160),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  eventDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
    message: "Please provide a valid date and time",
  }),
  durationHours: z.coerce.number().min(0.5).max(24).default(3),
  maxVolunteers: z.coerce.number().int().min(2).max(500).default(25),
  safetyNotes: z.string().trim().max(600).optional().or(z.literal("")),
  equipmentList: z.string().trim().max(400).optional().or(z.literal("")),
  reportId: z.string().trim().optional().or(z.literal("")),
});

export const eventUpdateSchema = z.object({
  status: EventStatusEnum.optional(),
  actualWasteCollectedKg: z.coerce.number().min(0).max(100000).optional(),
  safetyNotes: z.string().trim().max(600).optional(),
  equipmentList: z.string().trim().max(400).optional(),
  maxVolunteers: z.coerce.number().int().min(2).max(500).optional(),
});

export const eventAttendanceSchema = z.object({
  registrationId: z.string().min(1),
  attendanceStatus: AttendanceStatusEnum,
  hoursContributed: z.coerce.number().min(0).max(24).default(0),
});

export const volunteerAdminUpdateSchema = z.object({
  role: UserRoleEnum.optional(),
  isActive: z.boolean().optional(),
});

export const galleryCreateSchema = z.object({
  title: z.string().trim().min(4, "Title is required").max(120),
  riverName: z.string().trim().min(2, "River name is required").max(100),
  locationLabel: z.string().trim().min(3, "Location label is required").max(160),
  summary: z.string().trim().min(10, "Please describe the cleanup transformation").max(1000),
  wasteRemovedKg: z.coerce.number().min(0).max(100000),
  cleanedDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
    message: "Valid cleaned date is required",
  }),
  eventId: z.string().trim().optional().or(z.literal("")),
  reportId: z.string().trim().optional().or(z.literal("")),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, "Reset token is missing or invalid"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long"),
});
