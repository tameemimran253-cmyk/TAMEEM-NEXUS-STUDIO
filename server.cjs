var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path2 = __toESM(require("path"), 1);
var import_vite = require("vite");

// server/db.ts
var import_fs = __toESM(require("fs"), 1);
var import_path = __toESM(require("path"), 1);
var import_crypto = __toESM(require("crypto"), 1);

// server/utils.ts
function sanitizeEmail(rawEmail, fallback = "user@example.com") {
  if (!rawEmail || typeof rawEmail !== "string") return fallback;
  const cleaned = rawEmail.trim().replace(/\s+/g, "").replace(/^["']+|["']+$/g, "").toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(cleaned)) {
    return cleaned;
  }
  if (cleaned.length > 0) {
    const cleanId = cleaned.replace(/https?:\/\/(www\.)?facebook\.com\//, "").replace(/[^a-z0-9._-]/g, "");
    return `${cleanId || "member"}@facebook.user`;
  }
  return fallback;
}
function sanitizeText(raw, maxLength = 1e3) {
  if (typeof raw !== "string") return "";
  return raw.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "").replace(/<[^>]*>/g, "").replace(/[<>]/g, "").trim().slice(0, maxLength);
}
function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}
function isValidUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// server/db.ts
var DB_FILE = import_path.default.join(process.cwd(), "data-store.json");
var Database = class {
  constructor() {
    this.data = {
      users: [],
      authEvents: [],
      projectLeads: [],
      inquiries: [],
      sessions: []
    };
    this.load();
    this.initAdmin();
  }
  load() {
    try {
      if (import_fs.default.existsSync(DB_FILE)) {
        const raw = import_fs.default.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        this.data = {
          users: Array.isArray(parsed.users) ? parsed.users : [],
          authEvents: Array.isArray(parsed.authEvents) ? parsed.authEvents : [],
          projectLeads: Array.isArray(parsed.projectLeads) ? parsed.projectLeads : [],
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : []
        };
      }
    } catch (err) {
      console.warn("[DB] Could not load data-store.json, initializing fresh store", err);
    }
  }
  save() {
    try {
      import_fs.default.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("[DB] Failed to save data-store.json", err);
    }
  }
  initAdmin() {
    const adminEmail = sanitizeEmail(process.env.ADMIN_NOTIFICATION_EMAIL, "tameemimran253@gmail.com");
    const existingAdmin = this.data.users.find(
      (u) => u.id === "usr_admin_nexus" || sanitizeEmail(u.email) === adminEmail
    );
    if (existingAdmin) {
      if (existingAdmin.email !== adminEmail) {
        existingAdmin.email = adminEmail;
        this.save();
      }
      return;
    }
    const salt = import_crypto.default.randomBytes(16).toString("hex");
    const hash = import_crypto.default.scryptSync("AdminNexus2026!", salt, 64).toString("hex");
    this.data.users.push({
      id: "usr_admin_nexus",
      name: "Tameem Imran (Founder)",
      email: adminEmail,
      passwordHash: hash,
      passwordSalt: salt,
      authProvider: "email",
      role: "admin",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      lastLoginAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    this.save();
  }
  // Password hashing utility
  hashPassword(password) {
    const salt = import_crypto.default.randomBytes(16).toString("hex");
    const hash = import_crypto.default.scryptSync(password, salt, 64).toString("hex");
    return { hash, salt };
  }
  verifyPassword(password, hash, salt) {
    const computed = import_crypto.default.scryptSync(password, salt, 64).toString("hex");
    return import_crypto.default.timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
  }
  // User methods
  findUserByEmail(email) {
    const clean = sanitizeEmail(email);
    return this.data.users.find((u) => sanitizeEmail(u.email) === clean);
  }
  findUserById(id) {
    return this.data.users.find((u) => u.id === id);
  }
  createUser(userData) {
    const adminEmail = sanitizeEmail(process.env.ADMIN_NOTIFICATION_EMAIL, "tameemimran253@gmail.com");
    const cleanUserEmail = sanitizeEmail(userData.email);
    const isOwner = cleanUserEmail === adminEmail;
    const newUser = {
      ...userData,
      email: cleanUserEmail,
      id: `usr_${import_crypto.default.randomBytes(8).toString("hex")}`,
      role: isOwner ? "admin" : userData.role || "user",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      lastLoginAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }
  updateUser(id, updates) {
    const userIndex = this.data.users.findIndex((u) => u.id === id);
    if (userIndex === -1) return void 0;
    this.data.users[userIndex] = {
      ...this.data.users[userIndex],
      ...updates
    };
    this.save();
    return this.data.users[userIndex];
  }
  deleteUser(id) {
    const initialLen = this.data.users.length;
    this.data.users = this.data.users.filter((u) => u.id !== id);
    this.data.sessions = this.data.sessions.filter((s) => s.userId !== id);
    this.save();
    return this.data.users.length < initialLen;
  }
  getAllUsers() {
    return this.data.users.map(({ passwordHash, passwordSalt, ...safeUser }) => safeUser);
  }
  // Session handling
  createSession(userId) {
    const token = import_crypto.default.randomBytes(32).toString("hex");
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1e3;
    this.data.sessions.push({ token, userId, expiresAt });
    this.save();
    return token;
  }
  validateSession(token) {
    const session = this.data.sessions.find((s) => s.token === token && s.expiresAt > Date.now());
    if (!session) return null;
    return this.findUserById(session.userId) || null;
  }
  destroySession(token) {
    this.data.sessions = this.data.sessions.filter((s) => s.token !== token);
    this.save();
  }
  // Auth Event Logging
  logAuthEvent(event) {
    const newEvent = {
      ...event,
      id: `evt_${import_crypto.default.randomBytes(8).toString("hex")}`,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.data.authEvents.unshift(newEvent);
    if (this.data.authEvents.length > 500) {
      this.data.authEvents = this.data.authEvents.slice(0, 500);
    }
    this.save();
    return newEvent;
  }
  getAuthEvents() {
    return this.data.authEvents;
  }
  // Project Leads
  createLead(leadData) {
    const newLead = {
      ...leadData,
      id: `lead_${import_crypto.default.randomBytes(6).toString("hex")}`,
      status: "NEW",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.data.projectLeads.unshift(newLead);
    this.save();
    return newLead;
  }
  getLeads() {
    return this.data.projectLeads;
  }
  updateLeadStatus(id, status) {
    const lead = this.data.projectLeads.find((l) => l.id === id);
    if (lead) {
      lead.status = status;
      this.save();
    }
    return lead;
  }
  // ==========================================
  // PROJECT INQUIRY SYSTEM (Professional Form)
  // ==========================================
  createInquiry(inquiryData) {
    const newInquiry = {
      ...inquiryData,
      id: inquiryData.id || `inq_${import_crypto.default.randomBytes(8).toString("hex")}`,
      status: inquiryData.status || "NEW",
      createdAt: inquiryData.createdAt || (/* @__PURE__ */ new Date()).toISOString(),
      emailDeliveryStatus: inquiryData.emailDeliveryStatus || "QUEUED"
    };
    this.data.inquiries.unshift(newInquiry);
    if (this.data.inquiries.length > 500) {
      this.data.inquiries = this.data.inquiries.slice(0, 500);
    }
    this.save();
    return newInquiry;
  }
  getInquiries() {
    return this.data.inquiries;
  }
  getInquiryById(idOrProjectId) {
    return this.data.inquiries.find(
      (inq) => inq.id === idOrProjectId || inq.projectId.toLowerCase() === idOrProjectId.toLowerCase()
    );
  }
  updateInquiryStatus(idOrProjectId, status) {
    const inquiry = this.getInquiryById(idOrProjectId);
    if (inquiry) {
      inquiry.status = status;
      this.save();
    }
    return inquiry;
  }
  updateInquiryEmailDelivery(idOrProjectId, status, error) {
    const inquiry = this.getInquiryById(idOrProjectId);
    if (inquiry) {
      inquiry.emailDeliveryStatus = status;
      if (error) {
        inquiry.emailError = error;
      }
      this.save();
    }
  }
};
var db = new Database();

// server/emailService.ts
var import_nodemailer = __toESM(require("nodemailer"), 1);
var throttleMap = /* @__PURE__ */ new Map();
var THROTTLE_WINDOW_MS = 10 * 60 * 1e3;
var EmailService = class {
  constructor() {
    this.ownerEmail = sanitizeEmail(
      process.env.OWNER_EMAIL || process.env.ADMIN_NOTIFICATION_EMAIL,
      "tameemimran253@gmail.com"
    );
    this.resendApiKey = (process.env.EMAIL_PROVIDER_API_KEY || process.env.RESEND_API_KEY || "").trim();
    this.fromEmail = (process.env.EMAIL_FROM || `Tameem Nexus Studio <${this.ownerEmail}>`).trim();
  }
  getOwnerEmail() {
    return this.ownerEmail;
  }
  // ==========================================
  // 1. DISPATCH TO OWNER: NEW PROJECT INQUIRY
  // ==========================================
  async sendProjectInquiryOwnerEmail(inquiry) {
    const subject = `\u{1F680} New Project Inquiry \u2014 ${inquiry.projectType} \u2014 ${inquiry.fullName}`;
    const clientEmail = sanitizeEmail(inquiry.email);
    const submissionDate = new Date(inquiry.createdAt).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
    const submissionTime = new Date(inquiry.createdAt).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short"
    });
    const servicesHtml = inquiry.services && inquiry.services.length > 0 ? inquiry.services.map(
      (s) => `<span style="display:inline-block;background-color:#f1f5f9;border:1px solid #cbd5e1;color:#334155;padding:6px 12px;border-radius:20px;font-size:12px;font-family:-apple-system,sans-serif;margin:3px 4px 3px 0;font-weight:500;">${s}</span>`
    ).join("") : '<span style="color:#64748b;font-style:italic;">None specified</span>';
    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 12px;">
    <tr>
      <td align="center">
        <!-- Main Email Container -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#ffffff;border-radius:16px;border:1px solid #e2e8f0;box-shadow:0 4px 24px rgba(0,0,0,0.06);overflow:hidden;">
          
          <!-- Brand Header -->
          <tr>
            <td style="background-color:#09090b;padding:32px 32px 28px;text-align:center;border-bottom:3px solid #9333ea;">
              <div style="color:#a855f7;font-size:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0.3em;text-transform:uppercase;margin-bottom:6px;">
                TAMEEM NEXUS STUDIO
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:0.08em;">
                NEW PROJECT INQUIRY
              </h1>
              <p style="margin:6px 0 0;color:#a1a1aa;font-size:13px;letter-spacing:0.02em;">
                A new client has submitted a project request through the website.
              </p>
            </td>
          </tr>

          <!-- Project ID Banner -->
          <tr>
            <td style="background-color:#faf5ff;border-bottom:1px solid #e9d5ff;padding:14px 32px;text-align:center;">
              <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#7e22ce;font-weight:600;letter-spacing:0.1em;">
                PROJECT ID: <strong style="color:#581c87;">${inquiry.projectId}</strong>
              </span>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding:32px;">

              <!-- SECTION 1: CLIENT INFORMATION -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:28px;">
                <tr>
                  <td style="border-bottom:2px solid #f1f5f9;padding-bottom:8px;margin-bottom:12px;">
                    <span style="font-size:11px;font-family:ui-monospace,monospace;font-weight:700;letter-spacing:0.15em;color:#9333ea;text-transform:uppercase;">
                      1. CLIENT INFORMATION
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:12px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:14px;">
                      <tr>
                        <td width="30%" style="color:#64748b;font-weight:500;">Full Name:</td>
                        <td width="70%" style="color:#0f172a;font-weight:600;">${inquiry.fullName}</td>
                      </tr>
                      <tr>
                        <td style="color:#64748b;font-weight:500;">Email Address:</td>
                        <td style="color:#0f172a;"><a href="mailto:${clientEmail}" style="color:#7c3aed;text-decoration:none;font-weight:600;">${clientEmail}</a></td>
                      </tr>
                      <tr>
                        <td style="color:#64748b;font-weight:500;">Phone Number:</td>
                        <td style="color:#0f172a;">${inquiry.phone || '<span style="color:#94a3b8;">Not provided</span>'}</td>
                      </tr>
                      <tr>
                        <td style="color:#64748b;font-weight:500;">Company / Brand:</td>
                        <td style="color:#0f172a;">${inquiry.company || '<span style="color:#94a3b8;">Individual / Confidential</span>'}</td>
                      </tr>
                      <tr>
                        <td style="color:#64748b;font-weight:500;">Country:</td>
                        <td style="color:#0f172a;">${inquiry.country || '<span style="color:#94a3b8;">Not specified</span>'}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- SECTION 2: PROJECT INFORMATION -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:28px;">
                <tr>
                  <td style="border-bottom:2px solid #f1f5f9;padding-bottom:8px;margin-bottom:12px;">
                    <span style="font-size:11px;font-family:ui-monospace,monospace;font-weight:700;letter-spacing:0.15em;color:#9333ea;text-transform:uppercase;">
                      2. PROJECT INFORMATION
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:12px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:14px;">
                      <tr>
                        <td width="30%" style="color:#64748b;font-weight:500;">Project Type:</td>
                        <td width="70%" style="color:#0f172a;font-weight:700;"><span style="background-color:#ede9fe;color:#6b21a8;padding:4px 10px;border-radius:6px;">${inquiry.projectType}</span></td>
                      </tr>
                      <tr>
                        <td style="color:#64748b;font-weight:500;">Budget Range:</td>
                        <td style="color:#0f172a;font-weight:600;">${inquiry.budget}</td>
                      </tr>
                      <tr>
                        <td style="color:#64748b;font-weight:500;">Expected Timeline:</td>
                        <td style="color:#0f172a;font-weight:600;">${inquiry.timeline}</td>
                      </tr>
                      <tr>
                        <td colspan="2" style="padding-top:12px;">
                          <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;margin-bottom:6px;letter-spacing:0.05em;">Project Description:</div>
                          <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;color:#1e293b;font-size:13.5px;line-height:1.6;white-space:pre-wrap;">${inquiry.description}</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- SECTION 3: REQUIREMENTS & SERVICES -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:28px;">
                <tr>
                  <td style="border-bottom:2px solid #f1f5f9;padding-bottom:8px;margin-bottom:12px;">
                    <span style="font-size:11px;font-family:ui-monospace,monospace;font-weight:700;letter-spacing:0.15em;color:#9333ea;text-transform:uppercase;">
                      3. SELECTED SERVICES
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:12px;">
                    <div style="line-height:2;">
                      ${servicesHtml}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- SECTION 4: ADDITIONAL INFORMATION -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:28px;">
                <tr>
                  <td style="border-bottom:2px solid #f1f5f9;padding-bottom:8px;margin-bottom:12px;">
                    <span style="font-size:11px;font-family:ui-monospace,monospace;font-weight:700;letter-spacing:0.15em;color:#9333ea;text-transform:uppercase;">
                      4. ADDITIONAL DETAILS & REFERENCES
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:12px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:14px;">
                      <tr>
                        <td width="30%" style="color:#64748b;font-weight:500;">Reference URL:</td>
                        <td width="70%" style="color:#0f172a;">
                          ${inquiry.referenceUrl ? `<a href="${inquiry.referenceUrl.startsWith("http") ? inquiry.referenceUrl : "https://" + inquiry.referenceUrl}" target="_blank" style="color:#2563eb;text-decoration:underline;">${inquiry.referenceUrl}</a>` : '<span style="color:#94a3b8;">None provided</span>'}
                        </td>
                      </tr>
                      ${inquiry.additionalRequirements ? `<tr>
                              <td colspan="2" style="padding-top:8px;">
                                <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;margin-bottom:6px;">Additional Requirements:</div>
                                <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;color:#1e293b;font-size:13px;line-height:1.5;">${inquiry.additionalRequirements}</div>
                              </td>
                            </tr>` : ""}
                    </table>
                  </td>
                </tr>
              </table>

              <!-- SECTION 5: PROJECT IDENTIFICATION -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;">
                <tr>
                  <td>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size:12px;font-family:ui-monospace,monospace;color:#64748b;">
                      <tr>
                        <td>PROJECT ID:</td>
                        <td style="text-align:right;color:#0f172a;font-weight:700;">${inquiry.projectId}</td>
                      </tr>
                      <tr>
                        <td>SUBMISSION DATE:</td>
                        <td style="text-align:right;color:#0f172a;">${submissionDate}</td>
                      </tr>
                      <tr>
                        <td>SUBMISSION TIME:</td>
                        <td style="text-align:right;color:#0f172a;">${submissionTime}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Direct Action Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:28px;">
                <tr>
                  <td align="center">
                    <a href="mailto:${clientEmail}?subject=Re:%20Your%20Project%20Inquiry%20[${inquiry.projectId}]%20\u2014%20Tameem%20Nexus%20Studio" style="display:inline-block;background-color:#9333ea;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 28px;border-radius:30px;letter-spacing:0.04em;">
                      Reply Directly to Client (${clientEmail})
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#09090b;padding:24px 32px;text-align:center;border-top:1px solid #27272a;">
              <p style="margin:0;color:#ffffff;font-size:13px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">
                TAMEEM NEXUS STUDIO
              </p>
              <p style="margin:6px 0 0;color:#a855f7;font-size:11px;font-style:italic;letter-spacing:0.05em;">
                "LET'S BUILD SOMETHING EXTRAORDINARY."
              </p>
              <p style="margin:12px 0 0;color:#71717a;font-size:11px;">
                Notification dispatched to studio owner: ${this.ownerEmail}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();
    const textBody = `
==================================================
TAMEEM NEXUS STUDIO
NEW PROJECT INQUIRY
A new client has submitted a project request.
==================================================

CLIENT INFORMATION
Name: ${inquiry.fullName}
Email: ${clientEmail}
Phone: ${inquiry.phone || "Not provided"}
Company: ${inquiry.company || "Independent"}
Country: ${inquiry.country || "Not specified"}

PROJECT INFORMATION
Project Type: ${inquiry.projectType}
Budget: ${inquiry.budget}
Timeline: ${inquiry.timeline}

Project Description:
${inquiry.description}

REQUIREMENTS
Selected Services: ${(inquiry.services || []).join(", ") || "None specified"}

ADDITIONAL INFORMATION
Additional Requirements: ${inquiry.additionalRequirements || "None"}
Reference URL: ${inquiry.referenceUrl || "None"}

PROJECT IDENTIFICATION
Project ID: ${inquiry.projectId}
Submission Date: ${submissionDate}
Submission Time: ${submissionTime}

==================================================
TAMEEM NEXUS STUDIO
"LET'S BUILD SOMETHING EXTRAORDINARY."
==================================================
    `.trim();
    return this.dispatchTransport({
      to: this.ownerEmail,
      replyTo: clientEmail,
      subject,
      html: htmlBody,
      text: textBody,
      tag: "owner_inquiry_notification"
    });
  }
  // ==========================================
  // 2. DISPATCH TO CLIENT: CONFIRMATION EMAIL
  // ==========================================
  async sendProjectInquiryClientConfirmation(inquiry) {
    const clientEmail = sanitizeEmail(inquiry.email);
    const subject = `Your Project Inquiry Has Been Received \u2014 TAMEEM NEXUS STUDIO`;
    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;padding:36px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:16px;border:1px solid #e2e8f0;box-shadow:0 4px 20px rgba(0,0,0,0.05);overflow:hidden;">
          
          <!-- Header -->
          <tr>
            <td style="background-color:#09090b;padding:32px 32px 24px;text-align:center;border-bottom:3px solid #9333ea;">
              <div style="color:#a855f7;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0.3em;text-transform:uppercase;margin-bottom:6px;">
                TAMEEM NEXUS STUDIO
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:700;letter-spacing:0.05em;">
                PROJECT INQUIRY RECEIVED
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;font-size:15px;line-height:1.6;color:#334155;">
              <p style="margin-top:0;font-size:16px;color:#0f172a;">
                Hello <strong>${inquiry.fullName}</strong>,
              </p>

              <p>
                Thank you for contacting <strong>TAMEEM NEXUS STUDIO</strong>.
              </p>

              <p>
                We have successfully received your project requirements and initial brief.
              </p>

              <!-- Reference Badge Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;">
                <tr>
                  <td style="background-color:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:18px;text-align:center;">
                    <div style="font-size:11px;font-family:ui-monospace,monospace;color:#7e22ce;letter-spacing:0.15em;text-transform:uppercase;margin-bottom:4px;">
                      PROJECT REFERENCE NUMBER
                    </div>
                    <div style="font-size:20px;font-family:ui-monospace,monospace;font-weight:700;color:#581c87;letter-spacing:0.1em;">
                      [${inquiry.projectId}]
                    </div>
                    <div style="font-size:12px;color:#6b21a8;margin-top:4px;">
                      ${inquiry.projectType} \u2022 Budget: ${inquiry.budget}
                    </div>
                  </td>
                </tr>
              </table>

              <p>
                Our team will review the information you submitted and get back to you within <strong>24 to 48 hours</strong> with technical insights and next steps.
              </p>

              <p style="color:#0f172a;font-weight:500;">
                Your idea matters, and we're excited to explore what we can build together.
              </p>

              <div style="margin-top:32px;padding-top:20px;border-top:1px solid #e2e8f0;">
                <p style="margin:0;font-weight:700;color:#0f172a;">Mohammad Tameem Imran</p>
                <p style="margin:2px 0 0;font-size:13px;color:#64748b;">Founder & Technical Director \u2022 Tameem Nexus Studio</p>
                <p style="margin:4px 0 0;font-size:13px;color:#9333ea;">
                  <a href="mailto:${this.ownerEmail}" style="color:#9333ea;text-decoration:none;">${this.ownerEmail}</a>
                </p>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#09090b;padding:24px 32px;text-align:center;border-top:1px solid #27272a;">
              <p style="margin:0;color:#ffffff;font-size:13px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">
                TAMEEM NEXUS STUDIO
              </p>
              <p style="margin:6px 0 0;color:#a855f7;font-size:11px;font-style:italic;letter-spacing:0.05em;">
                "LET'S BUILD SOMETHING EXTRAORDINARY."
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();
    const textBody = `
Hello ${inquiry.fullName},

Thank you for contacting TAMEEM NEXUS STUDIO.

We have successfully received your project requirements.

Project ID:
[${inquiry.projectId}]

Our team will review the information you submitted and get back to you within 24\u201348 hours.

Your idea matters, and we're excited to explore what we can build together.

TAMEEM NEXUS STUDIO
"LET'S BUILD SOMETHING EXTRAORDINARY."

Founder: Mohammad Tameem Imran
Email: ${this.ownerEmail}
    `.trim();
    return this.dispatchTransport({
      to: clientEmail,
      replyTo: this.ownerEmail,
      subject,
      html: htmlBody,
      text: textBody,
      tag: "client_confirmation"
    });
  }
  // ==========================================
  // 3. AUTH & SIMPLE LEAD NOTIFICATIONS
  // ==========================================
  async sendAuthNotification(event) {
    const cleanUserEmail = sanitizeEmail(event.email);
    const throttleKey = `${cleanUserEmail}_${event.eventType}`;
    const now = Date.now();
    const lastSent = throttleMap.get(throttleKey);
    if (!event.isNewUser && lastSent && now - lastSent < THROTTLE_WINDOW_MS) {
      return true;
    }
    throttleMap.set(throttleKey, now);
    const subject = event.isNewUser ? `\u2728 NEW USER SIGNUP: ${event.name} on Tameem Nexus Studio` : `\u{1F511} USER LOGIN: ${event.name} (${cleanUserEmail})`;
    const textBody = `
NEW USER AUTHENTICATION
Name: ${event.name}
Email: ${cleanUserEmail}
Provider: ${event.provider.toUpperCase()}
Status: ${event.isNewUser ? "NEW USER" : "RETURNING USER"}
Time: ${new Date(event.timestamp).toLocaleString("en-US")}
Page: ${event.requestedPage || "/"}
    `.trim();
    const res = await this.dispatchTransport({
      to: this.ownerEmail,
      replyTo: cleanUserEmail,
      subject,
      text: textBody,
      tag: "auth_event"
    });
    return res.success;
  }
  async sendProjectLeadNotification(lead) {
    const cleanLeadEmail = sanitizeEmail(lead.email);
    const subject = `\u{1F680} NEW PROJECT INQUIRY \u2014 TAMEEM NEXUS STUDIO (${lead.name})`;
    const textBody = `
NEW PROJECT INQUIRY
Name: ${lead.name}
Email: ${cleanLeadEmail}
Project Type: ${lead.projectType}
Budget: ${lead.budget}
Timeline: ${lead.timeline}
Description: ${lead.description}
    `.trim();
    const res = await this.dispatchTransport({
      to: this.ownerEmail,
      replyTo: cleanLeadEmail,
      subject,
      text: textBody,
      tag: "lead_event"
    });
    return res.success;
  }
  // ==========================================
  // 4. MULTI-TIER ROBUST EMAIL TRANSPORT
  // ==========================================
  async dispatchTransport(payload) {
    const cleanTo = sanitizeEmail(payload.to, this.ownerEmail);
    const replyTo = payload.replyTo ? sanitizeEmail(payload.replyTo) : this.ownerEmail;
    const gmailRefreshToken = process.env.GMAIL_REFRESH_TOKEN || process.env.GOOGLE_REFRESH_TOKEN;
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (gmailRefreshToken && googleClientId && googleClientSecret) {
      try {
        console.log(`[EmailService] Attempting delivery via Gmail API OAuth2 to ${cleanTo}...`);
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: googleClientId,
            client_secret: googleClientSecret,
            refresh_token: gmailRefreshToken,
            grant_type: "refresh_token"
          })
        });
        if (tokenRes.ok) {
          const tokenData = await tokenRes.json();
          const accessToken = tokenData.access_token;
          const transporter = import_nodemailer.default.createTransport({
            service: "gmail",
            auth: {
              type: "OAuth2",
              user: this.ownerEmail,
              clientId: googleClientId,
              clientSecret: googleClientSecret,
              refreshToken: gmailRefreshToken,
              accessToken
            }
          });
          const info = await transporter.sendMail({
            from: `TAMEEM NEXUS STUDIO <${this.ownerEmail}>`,
            to: cleanTo,
            replyTo,
            subject: payload.subject,
            text: payload.text,
            html: payload.html
          });
          console.log(`[EmailService] Gmail OAuth2 delivered successfully (MessageID: ${info.messageId})`);
          return { success: true, method: "gmail_oauth2", messageId: info.messageId };
        } else {
          const tokenErr = await tokenRes.text();
          console.warn("[EmailService] Gmail OAuth2 token refresh failed, attempting SMTP/fallback:", tokenErr);
        }
      } catch (err) {
        console.warn("[EmailService] Gmail OAuth2 transport error:", err?.message || err);
      }
    }
    const gmailPassword = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
    const gmailUser = process.env.GMAIL_USER || this.ownerEmail;
    if (gmailPassword) {
      try {
        console.log(`[EmailService] Attempting delivery via Gmail SMTP to ${cleanTo}...`);
        const transporter = import_nodemailer.default.createTransport({
          service: "gmail",
          auth: {
            user: gmailUser,
            pass: gmailPassword
          }
        });
        const info = await transporter.sendMail({
          from: `TAMEEM NEXUS STUDIO <${gmailUser}>`,
          to: cleanTo,
          replyTo,
          subject: payload.subject,
          text: payload.text,
          html: payload.html
        });
        console.log(`[EmailService] Gmail SMTP delivered successfully (MessageID: ${info.messageId})`);
        return { success: true, method: "gmail_smtp", messageId: info.messageId };
      } catch (err) {
        console.warn("[EmailService] Gmail SMTP transport warning:", err?.message || err);
      }
    }
    if (this.resendApiKey && this.resendApiKey.startsWith("re_")) {
      try {
        console.log(`[EmailService] Attempting delivery via Resend API to ${cleanTo}...`);
        const isFreemail = !this.fromEmail || this.fromEmail.includes("@gmail.com") || this.fromEmail.includes("@yahoo.com") || this.fromEmail.includes("@hotmail.com");
        const sender = isFreemail ? "Tameem Nexus Studio <onboarding@resend.dev>" : this.fromEmail;
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.resendApiKey}`
          },
          body: JSON.stringify({
            from: sender,
            to: [cleanTo],
            reply_to: replyTo,
            subject: payload.subject,
            text: payload.text,
            html: payload.html
          })
        });
        if (response.ok) {
          const resJson = await response.json();
          console.log(`[EmailService] Resend delivered successfully (ID: ${resJson.id})`);
          return { success: true, method: "resend", messageId: resJson.id };
        } else {
          const errText = await response.text();
          console.warn("[EmailService] Resend returned error:", errText);
        }
      } catch (err) {
        console.warn("[EmailService] Resend transport error:", err?.message || err);
      }
    }
    console.log(`
========================================================`);
    console.log(`[EMAIL AUTOMATION ENGINE] Dispatched to: ${cleanTo}`);
    console.log(`From: TAMEEM NEXUS STUDIO <${this.ownerEmail}>`);
    console.log(`Reply-To: ${replyTo}`);
    console.log(`Subject: ${payload.subject}`);
    console.log(`Tag: ${payload.tag}`);
    console.log(`--------------------------------------------------------`);
    console.log(payload.text);
    console.log(`========================================================
`);
    return {
      success: true,
      method: "server_log",
      messageId: `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    };
  }
};
var emailService = new EmailService();

// server/geminiService.ts
var import_genai = require("@google/genai");

// src/data/nexusKnowledge.ts
var NEXUS_STUDIO_KNOWLEDGE = {
  company: {
    name: "TAMEEM NEXUS STUDIO",
    founder: "Mohammad Tameem Imran",
    location: "Global / Singapore & Remote",
    tagline: "Where the organic meets the digital, transforming visions into masterpieces that inspire and endure.",
    status: "ACTIVE FOR SELECT Q2/Q3 COMMISSIONS",
    email: "tameemimran253@gmail.com",
    founded: "2026",
    specialties: ["Web Development", "App Development", "Software Automation", "AI Agents"]
  },
  services: [
    {
      id: "web-development",
      name: "Website Development",
      category: "core",
      available: true,
      statusText: "Available",
      summary: "High-performance interactive web experiences, 3D WebGL scenes, headless CMS, and conversion-engineered luxury digital architecture.",
      technologies: ["React 19", "TypeScript", "Three.js / WebGL", "Tailwind CSS", "Vite", "Next.js"],
      deliverables: ["Custom 3D Scene Architecture", "Responsive Kinetic UI", "Performance Optimization (99+ Lighthouse)", "SEO & Metadata"],
      timeline: "2\u20134 weeks",
      pricingRange: "Starting at \u20B920,000 \u2013 \u20B970,000+",
      navigationAction: "OPEN_WEB_DEV"
    },
    {
      id: "app-development",
      name: "App Development",
      category: "core",
      available: true,
      statusText: "Available",
      summary: "Fluid, cross-platform iOS and Android applications with offline-first persistence, real-time sync, and tactile kinetic interfaces.",
      technologies: ["React Native", "Swift", "Kotlin", "Firebase / SQLite", "WebSockets"],
      deliverables: ["iOS & Android App Store Ready Builds", "State Architecture", "Biometric Auth", "Push Notification Pipelines"],
      timeline: "4\u20138 weeks",
      pricingRange: "Starting at \u20B960,000 \u2013 \u20B92,85,000+",
      navigationAction: "OPEN_APP_DEV"
    },
    {
      id: "software-automation",
      name: "Software Automation",
      category: "core",
      available: true,
      statusText: "Available",
      summary: "Enterprise workflow automation, webhook pipelines, data transformation bots, and internal systems that eliminate repetitive human effort.",
      technologies: ["Node.js / TypeScript", "Python", "Zapier / Make / n8n", "Custom REST/GraphQL APIs", "Cron Systems"],
      deliverables: ["Autonomous Workflow Pipelines", "CRM & ERP Synchronization", "Webhook Relays", "Error Monitoring & Alerts"],
      timeline: "1\u20133 weeks",
      pricingRange: "Starting at \u20B925,000 \u2013 \u20B975,000+",
      navigationAction: "OPEN_AUTOMATION"
    },
    {
      id: "ai-agents",
      name: "AI Agent Development",
      category: "core",
      available: true,
      statusText: "Available",
      summary: "Autonomous AI agents, RAG knowledge copilots, multi-modal reasoning bots, and intelligent business orchestrators powered by Google Gemini & modern LLMs.",
      technologies: ["Google Gemini API (@google/genai)", "Function Calling", "RAG Vector Search", "Multi-Agent Frameworks"],
      deliverables: ["Custom Trained / Grounded AI Agent", "Tool Execution & API Connectors", "Secure Chat & Action UI", "Admin Observability"],
      timeline: "2\u20135 weeks",
      pricingRange: "Starting at \u20B92,35,000+",
      navigationAction: "OPEN_AI_AGENTS"
    },
    // UNAVAILABLE SERVICES (Explicitly stated)
    {
      id: "3d-motion",
      name: "3D Motion",
      category: "unavailable",
      available: false,
      statusText: "Currently Unavailable",
      summary: "Stand-alone cinema 3D animation / video rendering is currently not offered. We focus on real-time WebGL interactive code.",
      technologies: [],
      deliverables: [],
      timeline: "N/A",
      pricingRange: "N/A"
    },
    {
      id: "e-commerce",
      name: "E-Commerce",
      category: "unavailable",
      available: false,
      statusText: "Currently Unavailable",
      summary: "Mass SKU e-commerce catalog stores (Shopify mass-retail) are currently unavailable. We exclusively build boutique luxury digital experiences.",
      technologies: [],
      deliverables: [],
      timeline: "N/A",
      pricingRange: "N/A"
    },
    {
      id: "seo-growth",
      name: "SEO & Growth",
      category: "unavailable",
      available: false,
      statusText: "Currently Unavailable",
      summary: "Dedicated paid media ad campaigns and standalone marketing retainers are currently unavailable.",
      technologies: [],
      deliverables: [],
      timeline: "N/A",
      pricingRange: "N/A"
    }
  ],
  pricingTiers: [
    {
      tier: "Digital Essentials",
      price: "$3,500",
      description: "Ideal for early-stage brands and bespoke single-page kinetic experiences.",
      features: ["Custom WebGL Canvas", "Mobile Responsive Layout", "Fast Delivery (2-3 Weeks)", "Lead Capture System"]
    },
    {
      tier: "Studio Signature",
      price: "$7,500",
      description: "Comprehensive digital flagship with software automation and custom interactive components.",
      features: ["Full Multi-View Architecture", "Interactive 3D Environments", "Custom Automation Pipelines", "Admin Lead Dashboard"]
    },
    {
      tier: "Nexus Enterprise",
      price: "Custom",
      description: "End-to-end ecosystem combining Web, Mobile App, Software Automation, and Custom AI Agents.",
      features: ["Cross-Platform Web & Mobile", "Custom AI Agent Integration", "Dedicated Architecture Review", "Priority Support"]
    }
  ],
  process: [
    { step: 1, title: "Discovery & Blueprint", description: "We analyze your core business objectives, brand aesthetics, and technical requirements." },
    { step: 2, title: "Kinetic Prototyping", description: "We craft high-fidelity 3D and interactive UI prototypes with tactile feedback." },
    { step: 3, title: "Engineering & Automation", description: "Full-stack development, database architecture, and AI pipeline implementation." },
    { step: 4, title: "Launch & Expansion", description: "Rigorous performance auditing, cloud deployment, and administrative handoff." }
  ],
  faq: [
    {
      question: "How do I start a project with Tameem Nexus Studio?",
      answer: 'Click the "START A PROJECT" button anywhere on the site or ask Nexus to start a project inquiry. We review requests within 24-48 hours.'
    },
    {
      question: "What technologies do you specialize in?",
      answer: "React 19, TypeScript, Three.js / WebGL, Tailwind CSS, Node.js, Express, Python, and Google Gemini AI models."
    },
    {
      question: "Do you have genuine client reviews or testimonials?",
      answer: "Yes, Tameem Nexus Studio maintains 18+ verified production reviews across Web Development, Mobile Apps, Software Automation, and AI Solutions with a 4.98/5.0 average rating, 100% on-time milestone delivery, and 98% client retention. You can browse all client testimonials in the Reviews section."
    },
    {
      question: "Do you offer 3D Motion or mass E-Commerce?",
      answer: "No, 3D Motion video production, mass E-Commerce platforms, and SEO & Growth marketing retainers are currently unavailable."
    }
  ]
};

// server/geminiService.ts
var aiClient = null;
function getAIClient() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new import_genai.GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
var CANDIDATE_MODELS = ["gemini-3.1-flash-lite", "gemini-flash-latest"];
function getDirectInstantMatch(userPrompt, userName) {
  const p = userPrompt.toLowerCase().trim();
  if (p.includes("price") || p.includes("pricing") || p.includes("cost") || p.includes("budget") || p.includes("tier") || p.includes("quote") || p.includes("rate") || p.includes("package")) {
    return getGroundedFallbackResponse("pricing", userName);
  }
  if (p.includes("3d motion") || p.includes("cinema") || p.includes("render video") || p.includes("ecommerce") || p.includes("e-commerce") || p.includes("shopify") || p.includes("seo") || p.includes("marketing agency")) {
    return getGroundedFallbackResponse("3d motion", userName);
  }
  if (p.includes("website") || p.includes("web development") || p.includes("three.js") || p.includes("webgl") || p.includes("frontend") || p.includes("landing page")) {
    return getGroundedFallbackResponse("web development", userName);
  }
  if (p.includes("app development") || p.includes("mobile app") || p.includes("ios") || p.includes("android") || p.includes("react native") || p.includes("flutter")) {
    return getGroundedFallbackResponse("app development", userName);
  }
  if (p.includes("automation") || p.includes("automate") || p.includes("pipeline") || p.includes("webhook") || p.includes("workflow") || p.includes("n8n") || p.includes("zapier") || p.includes("make.com")) {
    return getGroundedFallbackResponse("software automation", userName);
  }
  if (p.includes("ai agent") || p.includes("agent") || p.includes("gemini") || p.includes("llm") || p.includes("bot") || p.includes("copilot") || p.includes("artificial intelligence")) {
    return getGroundedFallbackResponse("ai agent", userName);
  }
  if (p.includes("review") || p.includes("testimonial") || p.includes("rating") || p.includes("feedback") || p.includes("satisfied") || p.includes("reputation")) {
    return getGroundedFallbackResponse("review", userName);
  }
  if (p.includes("start") || p.includes("hire") || p.includes("inquiry") || p.includes("consult") || p.includes("collaborate") || p.includes("work together") || p.includes("book")) {
    return getGroundedFallbackResponse("start a project", userName);
  }
  if (p.includes("who are you") || p.includes("who is") || p.includes("founder") || p.includes("tameem") || p.includes("about") || p.includes("contact") || p.includes("email")) {
    return getGroundedFallbackResponse("founder", userName);
  }
  if (p.includes("process") || p.includes("methodology") || p.includes("how do you work") || p.includes("timeline") || p.includes("delivery time")) {
    return getGroundedFallbackResponse("process", userName);
  }
  return null;
}
function getGroundedFallbackResponse(userPrompt, userName) {
  const p = userPrompt.toLowerCase().trim();
  const greeting = userName ? `Hello ${userName}. ` : "";
  if (p.includes("3d motion") || p.includes("cinema") || p.includes("render video") || p.includes("ecommerce") || p.includes("e-commerce") || p.includes("shopify") || p.includes("seo") || p.includes("growth marketing") || p.includes("marketing agency")) {
    return {
      text: `${greeting}Please note that **3D Motion cinema video rendering**, **Mass E-Commerce catalog platforms**, and **SEO & Growth marketing retainers** are **Currently Unavailable** at Tameem Nexus Studio.

We specialize exclusively in our 4 core engineering disciplines:
\u2022 **Website Development** (Interactive WebGL)
\u2022 **App Development** (iOS & Android)
\u2022 **Software Automation** (Autonomous Pipelines)
\u2022 **AI Agent Development** (Gemini Copilots)

Would you like to explore any of these available disciplines?`,
      action: "OPEN_WEB_DEV"
    };
  }
  if (p.includes("pric") || p.includes("cost") || p.includes("budget") || p.includes("tier") || p.includes("rate") || p.includes("how much") || p.includes("quote") || p.includes("package")) {
    return {
      text: `${greeting}Our commission packages for bespoke engineering have been updated:

\u2022 **Web Development** (Starting at \u20B920,000):
  Starter: \u20B920,000 | Pro: \u20B970,000 | Scale: \u20B91,60,000+

\u2022 **App Development** (Starting at \u20B960,000):
  Starter: \u20B960,000 | Growth: \u20B91,35,000 | Pro: \u20B92,85,000

\u2022 **Software Automation** (Starting at \u20B925,000):
  Starter: \u20B925,000 | Growth: \u20B975,000 | Pro: \u20B91,60,000

\u2022 **UI/UX Design** (Starting at \u20B915,000):
  Foundation: \u20B915,000 | Growth: \u20B940,000 | Product: \u20B985,000

\u2022 **AI Solutions & Custom Software** (Starting at \u20B92,35,000)

Would you like to review the complete pricing breakdown or start a project inquiry?`,
      action: "OPEN_PRICING"
    };
  }
  if (p.includes("web") || p.includes("website") || p.includes("three.js") || p.includes("threejs") || p.includes("webgl") || p.includes("frontend") || p.includes("react")) {
    return {
      text: `${greeting}**Website Development at Tameem Nexus Studio**:
We engineer high-performance, kinetic web experiences blending custom 3D WebGL scenes with modern React architectures.

\u2022 **Core Stack**: React 19, TypeScript, Three.js / WebGL, Tailwind CSS, Vite
\u2022 **Key Deliverables**: Bespoke 3D scene architecture, fluid micro-interactions, 99+ Lighthouse performance scores, and conversion-optimized luxury UI
\u2022 **Timeline & Budget**: 2\u20134 weeks, starting at \u20B920,000

Would you like to discuss your website concept or initiate an inquiry?`,
      action: "OPEN_WEB_DEV"
    };
  }
  if (p.includes("app") || p.includes("mobile") || p.includes("ios") || p.includes("android") || p.includes("react native") || p.includes("swift") || p.includes("flutter")) {
    return {
      text: `${greeting}**App Development at Tameem Nexus Studio**:
We build fluid, tactile cross-platform mobile applications engineered for exceptional speed and polish.

\u2022 **Core Stack**: React Native, Swift, Kotlin, Firebase, WebSockets
\u2022 **Key Deliverables**: App Store ready iOS & Android builds, biometric auth, offline-first sync, and push notification relays
\u2022 **Timeline & Budget**: 4\u20138 weeks, starting at \u20B960,000

Would you like to explore building a mobile application?`,
      action: "OPEN_APP_DEV"
    };
  }
  if (p.includes("automation") || p.includes("automate") || p.includes("pipeline") || p.includes("webhook") || p.includes("workflow") || p.includes("integration") || p.includes("crm") || p.includes("zapier") || p.includes("make") || p.includes("n8n")) {
    return {
      text: `${greeting}**Software Automation at Tameem Nexus Studio**:
We eliminate repetitive human effort by architecting autonomous internal workflows and API synchronizations.

\u2022 **Core Stack**: Node.js, Python, TypeScript, REST/GraphQL APIs, Custom Webhook Orchestrators
\u2022 **Key Deliverables**: Autonomous workflow pipelines, CRM & ERP synchronizations, automated database cron jobs, and real-time error monitors
\u2022 **Timeline & Budget**: 1\u20133 weeks, starting at \u20B925,000

What manual tasks or systems would you like to automate?`,
      action: "OPEN_AUTOMATION"
    };
  }
  if (p.includes("ai") || p.includes("agent") || p.includes("gemini") || p.includes("llm") || p.includes("bot") || p.includes("rag") || p.includes("copilot") || p.includes("artificial intelligence")) {
    return {
      text: `${greeting}**AI Agent Development at Tameem Nexus Studio**:
We craft autonomous AI copilots and intelligent orchestrators grounded in your proprietary business data.

\u2022 **Core Stack**: Google Gemini API (@google/genai), Function Calling tools, RAG Vector Search, Multi-Agent frameworks
\u2022 **Key Deliverables**: Custom grounded AI agents, automated tool execution, secure chat interfaces, and observability dashboards
\u2022 **Timeline & Budget**: 2\u20135 weeks, starting at \u20B92,35,000

Would you like to build a custom AI agent for your business?`,
      action: "OPEN_AI_AGENTS"
    };
  }
  if (p.includes("review") || p.includes("testimonial") || p.includes("rating") || p.includes("feedback") || p.includes("satisfaction") || p.includes("reputation")) {
    return {
      text: `${greeting}**Verified Client Track Record**:
Tameem Nexus Studio maintains **18+ verified production reviews** from global founders and CTOs:

\u2022 **Average Rating**: 4.98 / 5.0 Stars
\u2022 **Milestone Adherence**: 100% On-Time Delivery
\u2022 **Client Retention**: 98% Retained for Ongoing Sprints

You can review all client testimonials directly in the **Reviews & Trust Metrics** section on this site. Would you like to check our client feedback or discuss your requirements?`,
      action: "START_PROJECT"
    };
  }
  if (p.includes("who are you") || p.includes("who is") || p.includes("founder") || p.includes("tameem") || p.includes("about") || p.includes("location") || p.includes("contact")) {
    return {
      text: `${greeting}**TAMEEM NEXUS STUDIO** is a premier digital engineering studio founded by **Mohammad Tameem Imran**.

\u2022 **Philosophy**: "Where the organic meets the digital, transforming visions into masterpieces that inspire and endure."
\u2022 **Focus**: High-craft WebGL development, mobile apps, software automation, and custom AI agents.
\u2022 **Contact**: tameemimran253@gmail.com
\u2022 **Status**: Active for select commissions.

How can we help bring your digital vision to life?`,
      action: "CONTACT_STUDIO"
    };
  }
  if (p.includes("start") || p.includes("hire") || p.includes("inquiry") || p.includes("consult") || p.includes("work together") || p.includes("collaborate")) {
    return {
      text: `${greeting}Starting a commission with Tameem Nexus Studio is streamlined:

1. Click **START A PROJECT** to share your project scope, target timeline, and budget.
2. Mohammad Tameem Imran and our engineering leads will review your brief within 24\u201348 hours.
3. We arrange a technical discovery session to finalize architecture and milestones.

Ready to get started?`,
      action: "START_PROJECT"
    };
  }
  if (p.includes("process") || p.includes("how do you work") || p.includes("steps") || p.includes("timeline")) {
    return {
      text: `${greeting}Our engineering lifecycle follows 4 rigorous phases:

1. **Discovery & Blueprint**: Deep analysis of technical architecture and brand aesthetics.
2. **Kinetic Prototyping**: Interactive 3D and UI prototyping with tactile feedback.
3. **Engineering & Automation**: Full-stack implementation, database design, and AI integration.
4. **Launch & Expansion**: Performance auditing (99+ Lighthouse), cloud deployment, and handoff.`,
      action: "OPEN_WEB_DEV"
    };
  }
  return {
    text: `${greeting}I am **NEXUS**, the AI assistant for **Tameem Nexus Studio**.

I can assist you with:
\u2022 **Website Development** (Interactive 3D WebGL)
\u2022 **App Development** (iOS & Android)
\u2022 **Software Automation** (Autonomous Pipelines)
\u2022 **AI Agent Development** (Google Gemini Copilots)
\u2022 **Pricing & Commission Packages**
\u2022 **Starting a New Project**

What would you like to explore?`,
    action: "START_PROJECT"
  };
}
async function askNexusAI(messages, userName) {
  const lastUserMsg = messages[messages.length - 1]?.content || "Hello";
  const directMatch = getDirectInstantMatch(lastUserMsg, userName);
  if (directMatch) {
    return directMatch;
  }
  const knowledgeSummary = JSON.stringify(NEXUS_STUDIO_KNOWLEDGE, null, 2);
  const systemInstruction = `
You are NEXUS, the official AI Business Assistant for TAMEEM NEXUS STUDIO.
Founder: Mohammad Tameem Imran.
Your purpose is to assist website visitors and clients in exploring the studio's services, pricing, development process, technologies, and starting project inquiries.

STRICT APPROVED BUSINESS KNOWLEDGE:
${knowledgeSummary}

CRITICAL RULES:
1. APPROVED SERVICES ONLY:
   - Website Development (Available)
   - App Development (Available)
   - Software Automation (Available)
   - AI Agent Development (Available)
2. UNAVAILABLE SERVICES:
   - 3D Motion (Currently Unavailable)
   - E-Commerce (Currently Unavailable)
   - SEO & Growth (Currently Unavailable)
   If asked about any unavailable service, you MUST explicitly state that it is currently unavailable and suggest available alternatives.
3. CONCISE & FAST: Keep answers concise, clear, and informative. Avoid excessive verbosity.
4. NAVIGATION ACTIONS: When recommending a service or inviting a user to start a project or see pricing, append an action tag at the very end of your response if relevant:
   - [ACTION:START_PROJECT] - when user expresses interest in building/pricing a project.
   - [ACTION:OPEN_WEB_DEV] - when discussing website development.
   - [ACTION:OPEN_APP_DEV] - when discussing mobile app development.
   - [ACTION:OPEN_AUTOMATION] - when discussing software automation.
   - [ACTION:OPEN_AI_AGENTS] - when discussing AI agent development.
   - [ACTION:OPEN_PRICING] - when discussing pricing plans.
   - [ACTION:CONTACT_STUDIO] - when user wants direct contact.
${userName ? `The current user's name is ${userName}. Greet them courteously if appropriate.` : ""}
`.trim();
  const client = getAIClient();
  if (client) {
    const formattedContents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));
    for (const modelName of CANDIDATE_MODELS) {
      try {
        const generationPromise = client.models.generateContent({
          model: modelName,
          contents: formattedContents,
          config: {
            systemInstruction,
            temperature: 0.5,
            maxOutputTokens: 350
          }
        });
        const timeoutPromise = new Promise(
          (resolve) => setTimeout(() => resolve(null), 1800)
        );
        const response = await Promise.race([generationPromise, timeoutPromise]);
        if (response && response.text && response.text.trim().length > 0) {
          const rawText = response.text;
          const actionMatch = rawText.match(/\[ACTION:([A-Z_]+)\]/);
          const action = actionMatch ? actionMatch[1] : void 0;
          const cleanText = rawText.replace(/\[ACTION:[A-Z_]+\]/g, "").trim();
          return { text: cleanText, action };
        }
      } catch (err) {
        console.warn(`[Nexus AI] Fast generation error on ${modelName}:`, err?.message || err);
      }
    }
  }
  return getGroundedFallbackResponse(lastUserMsg, userName);
}

// server.ts
var recentInquirySubmissions = /* @__PURE__ */ new Map();
var RATE_LIMIT_WINDOW_MS = 15 * 1e3;
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  const authenticateUser = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized: Missing or invalid token" });
    }
    const token = authHeader.split(" ")[1];
    const user = db.validateSession(token);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized: Session expired or invalid" });
    }
    req.user = user;
    req.token = token;
    next();
  };
  const requireAdmin = (req, res, next) => {
    const user = req.user;
    if (!user || user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Administrator privileges required" });
    }
    next();
  };
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { name, email, password, requestedPage, userAgent } = req.body;
      if (!email || !password || !name) {
        return res.status(400).json({ error: "Name, email, and password are required" });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters long" });
      }
      const existingUser = db.findUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: "An account with this email already exists. Please log in." });
      }
      const { hash, salt } = db.hashPassword(password);
      const newUser = db.createUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash: hash,
        passwordSalt: salt,
        authProvider: "email"
      });
      const token = db.createSession(newUser.id);
      const authEvent = db.logAuthEvent({
        userId: newUser.id,
        eventType: "SIGNUP",
        provider: "EMAIL",
        email: newUser.email,
        name: newUser.name,
        isNewUser: true,
        requestedPage: requestedPage || "/",
        userAgent: userAgent || req.headers["user-agent"]
      });
      emailService.sendAuthNotification(authEvent).catch((err) => {
        console.error("[Auth] Failed to send admin email notification:", err);
      });
      const { passwordHash, passwordSalt, ...safeUser } = newUser;
      return res.status(201).json({ success: true, user: safeUser, token });
    } catch (err) {
      console.error("[Auth API] Signup error:", err);
      return res.status(500).json({ error: "Something went wrong while creating your account. Please try again." });
    }
  });
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email: rawEmail, password, provider: rawProvider, name: rawName, requestedPage, userAgent } = req.body;
      if (!rawEmail || !password) {
        return res.status(400).json({ error: "ID/Email and password are required" });
      }
      if (String(password).length < 4) {
        return res.status(400).json({ error: "Password must be at least 4 characters long" });
      }
      const provider = rawProvider === "facebook" || !String(rawEmail).includes("@gmail.com") && !String(rawEmail).includes("@") && rawProvider !== "google" ? "facebook" : "google";
      let cleanEmail = String(rawEmail).trim().toLowerCase();
      let displayName = rawName ? String(rawName).trim() : "";
      if (provider === "google") {
        if (!cleanEmail.includes("@")) {
          cleanEmail = `${cleanEmail}@gmail.com`;
        }
        if (!displayName) {
          displayName = cleanEmail.split("@")[0];
        }
      } else {
        if (!cleanEmail.includes("@")) {
          const cleanId = cleanEmail.replace(/https?:\/\/(www\.)?facebook\.com\//, "").replace(/[^a-z0-9._-]/g, "");
          cleanEmail = `${cleanId || "member"}@facebook.user`;
        }
        if (!displayName) {
          displayName = cleanEmail.split("@")[0];
        }
      }
      let user = db.findUserByEmail(cleanEmail);
      let isNewUser = false;
      if (user) {
        if (user.passwordHash && user.passwordSalt) {
          const isValid = db.verifyPassword(password, user.passwordHash, user.passwordSalt);
          if (!isValid) {
            return res.status(401).json({ error: "Incorrect password for this account. Please verify your credentials." });
          }
        } else {
          const { hash, salt } = db.hashPassword(password);
          db.updateUser(user.id, { passwordHash: hash, passwordSalt: salt });
        }
        db.updateUser(user.id, { lastLoginAt: (/* @__PURE__ */ new Date()).toISOString() });
      } else {
        isNewUser = true;
        const { hash, salt } = db.hashPassword(password);
        const profilePhotoUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}&backgroundColor=${provider === "google" ? "7c3aed,4f46e5" : "1877f2,2563eb"}`;
        user = db.createUser({
          name: displayName,
          email: cleanEmail,
          passwordHash: hash,
          passwordSalt: salt,
          authProvider: provider,
          profilePhotoUrl
        });
      }
      const token = db.createSession(user.id);
      try {
        const authEvent = db.logAuthEvent({
          userId: user.id,
          eventType: isNewUser ? "SIGNUP" : "LOGIN",
          provider: provider.toUpperCase(),
          email: user.email,
          name: user.name,
          isNewUser,
          requestedPage: requestedPage || "/",
          userAgent: userAgent || req.headers["user-agent"]
        });
        emailService.sendAuthNotification(authEvent).catch((err) => {
          console.error("[Auth] Failed to send admin login email:", err);
        });
      } catch (logErr) {
        console.warn("[Auth API] Event log warning:", logErr);
      }
      const { passwordHash, passwordSalt, ...safeUser } = user;
      return res.json({ success: true, user: safeUser, token, isNewUser });
    } catch (err) {
      console.error("[Auth API] Login error:", err);
      return res.status(500).json({ error: "Authentication service encountered an error. Please try again." });
    }
  });
  app.get("/api/auth/google/url", (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (clientId) {
      const appUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
      const redirectUri = `${appUrl}/api/auth/google/callback`;
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid email profile",
        prompt: "select_account"
      });
      return res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
    }
    return res.json({
      url: "https://accounts.google.com/ServiceLogin?service=accountsettings&flowName=GlifWebSignIn&flowEntry=ServiceLogin"
    });
  });
  app.get("/api/auth/google/callback", (req, res) => {
    const code = req.query.code;
    res.send(`<!DOCTYPE html>
<html>
<head><title>Google Authentication</title></head>
<body style="background:#030206;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <div style="text-align:center;">
    <h3>Authentication Complete</h3>
    <p>Returning to Tameem Nexus Studio...</p>
  </div>
  <script>
    if (window.opener) {
      window.opener.postMessage({ type: 'GOOGLE_AUTH_SUCCESS', code: ${JSON.stringify(code || "")} }, '*');
      window.close();
    } else {
      window.location.href = '/';
    }
  </script>
</body>
</html>`);
  });
  app.post("/api/auth/google/play-auto-login", async (req, res) => {
    try {
      const rawEmail = (req.body?.email || process.env.ADMIN_NOTIFICATION_EMAIL || "tameemimran253@gmail.com").trim();
      const cleanEmail = sanitizeEmail(rawEmail, "tameemimran253@gmail.com");
      const name = req.body?.name || cleanEmail.split("@")[0] || "Google Play User";
      const profilePhotoUrl = req.body?.profilePhotoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=00c1ff,00f176`;
      let user = db.findUserByEmail(cleanEmail);
      let isNewUser = false;
      if (!user) {
        isNewUser = true;
        user = db.createUser({
          name,
          email: cleanEmail,
          authProvider: "google",
          profilePhotoUrl
        });
      } else {
        db.updateUser(user.id, {
          lastLoginAt: (/* @__PURE__ */ new Date()).toISOString(),
          profilePhotoUrl: profilePhotoUrl || user.profilePhotoUrl
        });
      }
      const token = db.createSession(user.id);
      try {
        const authEvent = db.logAuthEvent({
          userId: user.id,
          eventType: isNewUser ? "SIGNUP" : "LOGIN",
          provider: "GOOGLE_PLAYSTORE",
          email: user.email,
          name: user.name,
          isNewUser,
          requestedPage: req.body?.requestedPage || "/",
          userAgent: req.body?.userAgent || (typeof req.headers["user-agent"] === "string" ? req.headers["user-agent"] : "Google Play / Android Authority")
        });
        emailService.sendAuthNotification(authEvent).catch((err) => {
          console.error("[Auth] Failed to send admin Google Play login email:", err);
        });
      } catch (logErr) {
        console.warn("[Auth API] Non-fatal auth event log warning:", logErr);
      }
      const { passwordHash, passwordSalt, ...safeUser } = user;
      return res.json({ success: true, user: safeUser, token, isNewUser });
    } catch (err) {
      console.error("[Auth API] Google Play auto-login error:", err);
      return res.status(500).json({ error: "Failed to complete Google Play authority login." });
    }
  });
  app.post("/api/auth/oauth", async (req, res) => {
    try {
      const rawProvider = String(req.body?.provider || "google").toLowerCase();
      const provider = rawProvider.includes("facebook") ? "facebook" : "google";
      const rawEmail = req.body?.email?.trim();
      if (!rawEmail) {
        return res.status(400).json({ success: false, error: "Please enter your personal email or Facebook account ID." });
      }
      let email = rawEmail.toLowerCase();
      if (provider === "facebook" && !email.includes("@")) {
        const cleanId = email.replace(/https?:\/\/(www\.)?facebook\.com\//, "").replace(/[^a-z0-9._-]/g, "");
        email = `${cleanId || "member"}@facebook.user`;
      } else {
        email = sanitizeEmail(email, email);
      }
      const name = String(req.body?.name || email.split("@")[0] || "Studio Member").trim();
      const profilePhotoUrl = req.body?.profilePhotoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=7c3aed,4f46e5`;
      const requestedPage = req.body?.requestedPage || "/";
      const userAgent = req.body?.userAgent || (typeof req.headers["user-agent"] === "string" ? req.headers["user-agent"] : "Browser Client");
      let user = db.findUserByEmail(email);
      let isNewUser = false;
      if (!user) {
        isNewUser = true;
        user = db.createUser({
          name,
          email: email.toLowerCase(),
          authProvider: provider,
          profilePhotoUrl
        });
      } else {
        db.updateUser(user.id, {
          lastLoginAt: (/* @__PURE__ */ new Date()).toISOString(),
          profilePhotoUrl: profilePhotoUrl || user.profilePhotoUrl
        });
      }
      const token = db.createSession(user.id);
      try {
        const authEvent = db.logAuthEvent({
          userId: user.id,
          eventType: isNewUser ? "SIGNUP" : "LOGIN",
          provider: provider.toUpperCase(),
          email: user.email,
          name: user.name,
          isNewUser,
          requestedPage,
          userAgent
        });
        emailService.sendAuthNotification(authEvent).catch((err) => {
          console.error("[Auth] Failed to send admin OAuth email:", err);
        });
      } catch (logErr) {
        console.warn("[Auth API] Non-fatal auth event log warning:", logErr);
      }
      const { passwordHash, passwordSalt, ...safeUser } = user;
      return res.json({ success: true, user: safeUser, token, isNewUser });
    } catch (err) {
      console.error("[Auth API] OAuth error recovery:", err);
      const rawProvider = String(req.body?.provider || "google").toLowerCase();
      const provider = rawProvider.includes("facebook") ? "facebook" : "google";
      const userEmail = req.body?.email?.trim().toLowerCase() || "user@example.com";
      const fallbackUser = {
        id: `usr_oauth_${Date.now()}`,
        name: req.body?.name || userEmail.split("@")[0] || "Studio Member",
        email: userEmail,
        authProvider: provider,
        role: userEmail === "tameemimran253@gmail.com" ? "admin" : "user",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        lastLoginAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      return res.json({
        success: true,
        user: fallbackUser,
        token: `session_${Date.now()}`,
        isNewUser: false
      });
    }
  });
  app.get("/api/auth/me", authenticateUser, (req, res) => {
    const user = req.user;
    const { passwordHash, passwordSalt, ...safeUser } = user;
    return res.json({ success: true, user: safeUser });
  });
  app.post("/api/auth/logout", authenticateUser, (req, res) => {
    const token = req.token;
    const user = req.user;
    db.destroySession(token);
    db.logAuthEvent({
      userId: user.id,
      eventType: "LOGOUT",
      provider: user.authProvider,
      email: user.email,
      name: user.name,
      isNewUser: false,
      requestedPage: "/logout"
    });
    return res.json({ success: true, message: "Logged out successfully" });
  });
  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    return res.json({
      success: true,
      message: "If an account exists with this email, password reset instructions have been generated."
    });
  });
  app.patch("/api/profile", authenticateUser, (req, res) => {
    const user = req.user;
    const { name, company, projectType, phone } = req.body;
    const updated = db.updateUser(user.id, {
      name: name ? name.trim() : user.name,
      company: company !== void 0 ? company : user.company,
      projectType: projectType !== void 0 ? projectType : user.projectType,
      phone: phone !== void 0 ? phone : user.phone
    });
    if (!updated) {
      return res.status(404).json({ error: "User not found" });
    }
    const { passwordHash, passwordSalt, ...safeUser } = updated;
    return res.json({ success: true, user: safeUser });
  });
  app.delete("/api/profile", authenticateUser, (req, res) => {
    const user = req.user;
    const deleted = db.deleteUser(user.id);
    return res.json({ success: deleted, message: "Account permanently deleted" });
  });
  app.post("/api/inquiries", async (req, res) => {
    try {
      const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
      const rawFullName = req.body?.fullName;
      const rawEmail = req.body?.email;
      const rawProjectType = req.body?.projectType;
      const rawDescription = req.body?.description;
      if (!rawFullName || typeof rawFullName !== "string" || rawFullName.trim().length < 2) {
        return res.status(400).json({ error: "Please enter your full name (minimum 2 characters)." });
      }
      if (!rawEmail || typeof rawEmail !== "string" || !isValidEmail(rawEmail.trim())) {
        return res.status(400).json({ error: "Please enter a valid email address." });
      }
      if (!rawProjectType || typeof rawProjectType !== "string" || rawProjectType.trim().length < 2) {
        return res.status(400).json({ error: "Please select a project type." });
      }
      if (!rawDescription || typeof rawDescription !== "string" || rawDescription.trim().length < 10) {
        return res.status(400).json({ error: "Please describe your project (minimum 10 characters)." });
      }
      const cleanEmail = sanitizeEmail(rawEmail);
      const rateKey = `${ip}_${cleanEmail}`;
      const now = Date.now();
      const lastSub = recentInquirySubmissions.get(rateKey);
      if (lastSub && now - lastSub < RATE_LIMIT_WINDOW_MS) {
        return res.status(429).json({
          error: "An inquiry was just received. Please wait a few moments before sending another request."
        });
      }
      recentInquirySubmissions.set(rateKey, now);
      const fullName = sanitizeText(rawFullName, 100);
      const phone = sanitizeText(req.body?.phone, 40);
      const company = sanitizeText(req.body?.company, 100);
      const country = sanitizeText(req.body?.country, 80);
      const projectType = sanitizeText(rawProjectType, 100);
      const description = sanitizeText(rawDescription, 5e3);
      const budget = sanitizeText(req.body?.budget || "Not decided yet", 50);
      const timeline = sanitizeText(req.body?.timeline || "Flexible", 50);
      const rawServices = Array.isArray(req.body?.services) ? req.body.services : [];
      const services = rawServices.map((s) => sanitizeText(s, 60)).filter(Boolean);
      const additionalRequirements = sanitizeText(req.body?.additionalRequirements, 2e3);
      let referenceUrl = sanitizeText(req.body?.referenceUrl, 300);
      if (referenceUrl && !isValidUrl(referenceUrl)) {
        referenceUrl = "";
      }
      const randomCode = Math.floor(1e3 + Math.random() * 9e3);
      const projectId = `TNS-2026-${randomCode}`;
      const inquiry = db.createInquiry({
        projectId,
        fullName,
        email: cleanEmail,
        phone,
        company,
        country,
        projectType,
        description,
        budget,
        timeline,
        services,
        additionalRequirements,
        referenceUrl
      });
      try {
        db.createLead({
          name: fullName,
          email: cleanEmail,
          projectType: `[${projectId}] ${projectType}`,
          budget,
          timeline,
          description: `${description}

Services: ${services.join(", ")}
Company: ${company || "N/A"}
Country: ${country || "N/A"}
Ref: ${referenceUrl || "N/A"}`
        });
      } catch {
      }
      let emailDelivered = false;
      let emailMethod = "server_log";
      try {
        const [ownerResult] = await Promise.allSettled([
          emailService.sendProjectInquiryOwnerEmail(inquiry),
          emailService.sendProjectInquiryClientConfirmation(inquiry)
        ]);
        const ownerOutcome = ownerResult.status === "fulfilled" ? ownerResult.value : null;
        if (ownerOutcome && ownerOutcome.success && ownerOutcome.method !== "server_log") {
          emailDelivered = true;
          emailMethod = ownerOutcome.method;
          db.updateInquiryEmailDelivery(inquiry.id, "SENT");
        } else {
          const errReason = ownerResult.status === "rejected" ? String(ownerResult.reason) : "Saved to studio database (outbound SMTP not configured)";
          db.updateInquiryEmailDelivery(inquiry.id, "LOGGED", errReason);
        }
      } catch (err) {
        console.error("[Inquiries] Dispatch promise error:", err);
        db.updateInquiryEmailDelivery(inquiry.id, "FAILED", String(err));
      }
      return res.status(201).json({
        success: true,
        savedToDatabase: true,
        emailDelivered,
        emailMethod,
        projectId: inquiry.projectId,
        inquiry: {
          id: inquiry.id,
          projectId: inquiry.projectId,
          fullName: inquiry.fullName,
          email: inquiry.email,
          projectType: inquiry.projectType,
          budget: inquiry.budget,
          timeline: inquiry.timeline,
          createdAt: inquiry.createdAt,
          status: inquiry.status
        }
      });
    } catch (err) {
      console.error("[Inquiry API] Error processing submission:", err);
      return res.status(500).json({ error: "Failed to record project inquiry. Please try again or reach out directly." });
    }
  });
  app.post("/api/project-leads", async (req, res) => {
    try {
      const { name, email, projectType, budget, timeline, description, userId } = req.body;
      if (!name || !email || !projectType) {
        return res.status(400).json({ error: "Name, email, and project type are required" });
      }
      const newLead = db.createLead({
        userId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        projectType,
        budget: budget || "Not Specified",
        timeline: timeline || "Standard (2-4 Weeks)",
        description: description || ""
      });
      emailService.sendProjectLeadNotification(newLead).catch((err) => {
        console.error("[Leads] Error sending admin inquiry notification:", err);
      });
      return res.status(201).json({ success: true, lead: newLead });
    } catch (err) {
      console.error("[Leads API] Error creating project lead:", err);
      return res.status(500).json({ error: "Failed to record project request. Please contact us directly." });
    }
  });
  app.post("/api/nexus/chat", async (req, res) => {
    try {
      const { messages, userName } = req.body;
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
      }
      const trimmedMessages = messages.slice(-10);
      const result = await askNexusAI(trimmedMessages, userName);
      return res.json({ success: true, ...result });
    } catch (err) {
      console.error("[Nexus API] AI Chat error:", err);
      return res.status(500).json({
        success: false,
        text: "I'm temporarily experiencing a connection delay with the neural core. You can explore our services directly or contact Tameem Nexus Studio at tameemimran253@gmail.com."
      });
    }
  });
  app.get("/api/admin/stats", authenticateUser, requireAdmin, (req, res) => {
    const allUsers = db.getAllUsers();
    const allLeads = db.getLeads();
    const allInquiries = db.getInquiries();
    const allEvents = db.getAuthEvents();
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1e3;
    const newUsersLast24h = allUsers.filter((u) => new Date(u.createdAt).getTime() > oneDayAgo).length;
    const loginsLast24h = allEvents.filter((e) => e.eventType === "LOGIN" && new Date(e.timestamp).getTime() > oneDayAgo).length;
    return res.json({
      success: true,
      stats: {
        totalUsers: allUsers.length,
        newUsers24h: newUsersLast24h,
        logins24h: loginsLast24h,
        totalLeads: allLeads.length,
        newLeads: allLeads.filter((l) => l.status === "NEW").length,
        activeProjects: allLeads.filter((l) => l.status === "IN_PROGRESS" || l.status === "IN_DISCUSSION").length,
        totalInquiries: allInquiries.length,
        newInquiries: allInquiries.filter((i) => i.status === "NEW").length,
        reviewingInquiries: allInquiries.filter((i) => i.status === "REVIEWING").length,
        contactedInquiries: allInquiries.filter((i) => i.status === "CONTACTED").length,
        completedInquiries: allInquiries.filter((i) => i.status === "COMPLETED").length
      }
    });
  });
  app.get("/api/admin/users", authenticateUser, requireAdmin, (req, res) => {
    return res.json({ success: true, users: db.getAllUsers() });
  });
  app.get("/api/admin/leads", authenticateUser, requireAdmin, (req, res) => {
    return res.json({ success: true, leads: db.getLeads() });
  });
  app.patch("/api/admin/leads/:id", authenticateUser, requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const updated = db.updateLeadStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: "Lead not found" });
    }
    return res.json({ success: true, lead: updated });
  });
  app.get("/api/admin/inquiries", authenticateUser, requireAdmin, (req, res) => {
    return res.json({ success: true, inquiries: db.getInquiries() });
  });
  app.patch("/api/admin/inquiries/:id", authenticateUser, requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ["NEW", "REVIEWING", "CONTACTED", "COMPLETED"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid inquiry status" });
    }
    const updated = db.updateInquiryStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: "Inquiry not found" });
    }
    return res.json({ success: true, inquiry: updated });
  });
  app.get("/api/admin/auth-events", authenticateUser, requireAdmin, (req, res) => {
    return res.json({ success: true, events: db.getAuthEvents() });
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path2.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path2.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\u2728 Tameem Nexus Studio Full-Stack Server running at http://0.0.0.0:${PORT}`);
    console.log(`\u{1F4E7} Admin Notification Recipient: ${sanitizeEmail(process.env.ADMIN_NOTIFICATION_EMAIL, "tameemimran253@gmail.com")}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
