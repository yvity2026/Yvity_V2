import { NextResponse } from "next/server";

import { ValidateUser } from "@/lib/auth/ValidateUser";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supabase = createAdminClient();

const PAGE = {
  width: 595,
  height: 842,
  marginX: 42,
};

function formatDateTime(value) {
  if (!value) return "N/A";

  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatAmount(amount, currency = "INR") {
  const normalizedAmount = Number(amount || 0) / 100;
  const normalizedCurrency = String(currency || "INR").toUpperCase();

  return `${normalizedCurrency} ${normalizedAmount.toFixed(2)}`;
}

function getPlanLabel(planId) {
  const plan = String(planId || "").trim().toLowerCase();

  if (plan === "gold") return "Gold Plan";
  if (plan === "silver") return "Silver Plan";

  return plan ? `${plan.charAt(0).toUpperCase()}${plan.slice(1)} Plan` : "N/A";
}

function getStatusLabel(status) {
  const normalized = String(status || "").trim().toLowerCase();

  if (normalized === "paid") return "Completed";
  if (normalized === "created") return "Pending";
  if (normalized === "failed") return "Failed";
  if (normalized === "processing") return "Processing";

  return normalized || "N/A";
}

function escapePdfText(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function hexToRgb(hex) {
  const normalized = hex.replace("#", "");
  const value =
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : normalized;

  const parsed = Number.parseInt(value, 16);

  return {
    r: ((parsed >> 16) & 255) / 255,
    g: ((parsed >> 8) & 255) / 255,
    b: (parsed & 255) / 255,
  };
}

function colorCommand(hex, operator) {
  const { r, g, b } = hexToRgb(hex);
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} ${operator}`;
}

function rect(x, y, width, height, fillHex) {
  return [
    "q",
    colorCommand(fillHex, "rg"),
    `${x} ${y} ${width} ${height} re f`,
    "Q",
  ].join("\n");
}

function line(x1, y1, x2, y2, strokeHex, width = 1) {
  return [
    "q",
    colorCommand(strokeHex, "RG"),
    `${width} w`,
    `${x1} ${y1} m`,
    `${x2} ${y2} l S`,
    "Q",
  ].join("\n");
}

function text(value, x, y, options = {}) {
  const {
    size = 12,
    font = "F1",
    color = "#111827",
  } = options;

  return [
    "BT",
    `/${font} ${size} Tf`,
    colorCommand(color, "rg"),
    `1 0 0 1 ${x} ${y} Tm`,
    `(${escapePdfText(value)}) Tj`,
    "ET",
  ].join("\n");
}

function buildPdfBuffer(payment, user) {
  const amount = formatAmount(payment.amount, payment.currency || "INR");
  const status = getStatusLabel(payment.status);
  const plan = getPlanLabel(payment.plan_id);
  const generatedOn = formatDateTime(new Date().toISOString());
  const paidAt = formatDateTime(payment.paid_at);
  const createdAt = formatDateTime(payment.created_at);
  const method = payment.payment_method || "N/A";
  const mobile = user?.mobile || "N/A";
  const email = user?.email || "N/A";
  const advisorName = user?.name || "N/A";
  const orderId = payment.razorpay_order_id || "N/A";
  const paymentId = payment.razorpay_payment_id || "N/A";
  const receipt = payment.receipt || "N/A";

  const sections = [];

  sections.push(rect(0, PAGE.height - 132, PAGE.width, 132, "#0A4A4A"));
  sections.push(text("YVITY PAYMENT STATEMENT", PAGE.marginX, 780, {
    size: 22,
    font: "F2",
    color: "#FFFFFF",
  }));
  sections.push(text("Digital receipt for advisor subscription payment", PAGE.marginX, 756, {
    size: 10,
    color: "#D1FAE5",
  }));
  sections.push(text(`Generated On: ${generatedOn}`, PAGE.marginX, 724, {
    size: 11,
    color: "#E6FFFA",
  }));

  sections.push(rect(PAGE.marginX, 650, 160, 62, "#F3F4F6"));
  sections.push(rect(PAGE.marginX + 175, 650, 160, 62, "#EFF6FF"));
  sections.push(rect(PAGE.marginX + 350, 650, 160, 62, "#ECFDF5"));

  sections.push(text("Amount", PAGE.marginX + 14, 692, {
    size: 10,
    color: "#6B7280",
  }));
  sections.push(text(amount, PAGE.marginX + 14, 668, {
    size: 18,
    font: "F2",
    color: "#111827",
  }));

  sections.push(text("Plan", PAGE.marginX + 189, 692, {
    size: 10,
    color: "#6B7280",
  }));
  sections.push(text(plan, PAGE.marginX + 189, 668, {
    size: 18,
    font: "F2",
    color: "#1D4ED8",
  }));

  sections.push(text("Status", PAGE.marginX + 364, 692, {
    size: 10,
    color: "#6B7280",
  }));
  sections.push(text(status, PAGE.marginX + 364, 668, {
    size: 18,
    font: "F2",
    color: "#047857",
  }));

  sections.push(text("ACCOUNT HOLDER", PAGE.marginX, 618, {
    size: 10,
    font: "F2",
    color: "#6B7280",
  }));
  sections.push(rect(PAGE.marginX, 526, 511, 80, "#FFFFFF"));
  sections.push(line(PAGE.marginX, 606, PAGE.marginX + 511, 606, "#E5E7EB"));
  sections.push(text("Name", PAGE.marginX + 14, 586, {
    size: 10,
    color: "#6B7280",
  }));
  sections.push(text(advisorName, PAGE.marginX + 14, 564, {
    size: 14,
    font: "F2",
    color: "#111827",
  }));
  sections.push(text("Mobile", PAGE.marginX + 220, 586, {
    size: 10,
    color: "#6B7280",
  }));
  sections.push(text(mobile, PAGE.marginX + 220, 564, {
    size: 14,
    font: "F2",
    color: "#111827",
  }));
  sections.push(text("Email", PAGE.marginX + 14, 542, {
    size: 10,
    color: "#6B7280",
  }));
  sections.push(text(email, PAGE.marginX + 14, 522, {
    size: 12,
    color: "#111827",
  }));

  sections.push(text("TRANSACTION SUMMARY", PAGE.marginX, 490, {
    size: 10,
    font: "F2",
    color: "#6B7280",
  }));

  const tableX = PAGE.marginX;
  const tableWidth = 511;
  const headerY = 455;
  const rowHeight = 34;

  sections.push(rect(tableX, headerY, tableWidth, rowHeight, "#EAF4F4"));
  sections.push(text("Field", tableX + 14, headerY + 12, {
    size: 11,
    font: "F2",
    color: "#0A4A4A",
  }));
  sections.push(text("Details", tableX + 180, headerY + 12, {
    size: 11,
    font: "F2",
    color: "#0A4A4A",
  }));

  const rows = [
    ["Plan", plan],
    ["Payment Method", method],
    ["Paid At", paidAt],
    ["Created At", createdAt],
    ["Razorpay Order ID", orderId],
    ["Razorpay Payment ID", paymentId],
    ["Receipt", receipt],
  ];

  if (payment.failure_reason) {
    rows.push(["Failure Reason", payment.failure_reason]);
  }

  let currentY = headerY - rowHeight;

  rows.forEach(([label, value], index) => {
    const fill = index % 2 === 0 ? "#FFFFFF" : "#F9FAFB";
    sections.push(rect(tableX, currentY, tableWidth, rowHeight, fill));
    sections.push(line(tableX, currentY, tableX + tableWidth, currentY, "#E5E7EB"));
    sections.push(text(label, tableX + 14, currentY + 12, {
      size: 10,
      font: "F2",
      color: "#374151",
    }));
    sections.push(text(value, tableX + 180, currentY + 12, {
      size: 10,
      color: "#111827",
    }));
    currentY -= rowHeight;
  });

  sections.push(line(tableX + 165, headerY, tableX + 165, currentY + rowHeight, "#E5E7EB"));
  sections.push(line(tableX, currentY + rowHeight, tableX + tableWidth, currentY + rowHeight, "#E5E7EB"));

  sections.push(rect(PAGE.marginX, 72, 511, 52, "#F8FAFC"));
  sections.push(text("Secure record", PAGE.marginX + 14, 103, {
    size: 11,
    font: "F2",
    color: "#0F172A",
  }));
  sections.push(text("This statement is generated by YVITY for your payment records.", PAGE.marginX + 14, 84, {
    size: 10,
    color: "#475569",
  }));

  const content = sections.join("\n");
  const streamLength = Buffer.byteLength(content, "utf8");

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj`,
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj",
    `6 0 obj\n<< /Length ${streamLength} >>\nstream\n${content}\nendstream\nendobj`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object) => {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${object}\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}

export async function GET(_request, context) {
  try {
    const user = await ValidateUser();

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { paymentId } = await context.params;

    if (!paymentId) {
      return NextResponse.json(
        { error: "Payment ID is required" },
        { status: 400 }
      );
    }

    const { data: payment, error } = await supabase
      .from("advisor_payments")
      .select("*")
      .eq("id", paymentId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error || !payment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    if (payment.status !== "paid") {
      return NextResponse.json(
        { error: "Only completed payments can be downloaded" },
        { status: 400 }
      );
    }

    const pdfBuffer = buildPdfBuffer(payment, user);
    const fileName = `payment-${payment.id.slice(0, 8)}.pdf`;

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": String(pdfBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Payment PDF download error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
