"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/authz";
import { retellStartTestCall } from "@/lib/retell";

export async function testCallAction(formData: FormData) {
  await requireRole(["ADMIN", "SETTER"]);
  const agentId = String(formData.get("agentId") || "");
  const to = String(formData.get("to") || process.env.RETELL_TEST_NUMBER || "");

  if (!agentId) throw new Error("agentId required");
  if (!to) throw new Error("Missing 'to' number or RETELL_TEST_NUMBER env var");

  const agent = await prisma.retellAgent.findUnique({ where: { id: agentId } });
  if (!agent) throw new Error("Agent not found");

  await retellStartTestCall({
    agentId: agent.retellId || agent.name,
    to,
    meta: { source: "dashboard:testCall", by: "server-action" },
  });

  revalidatePath("/settings/retell");
}

export async function createAgentAction(formData: FormData) {
  await requireRole(["ADMIN"]);
  const name = String(formData.get("name") || "").trim();
  const retellId = String(formData.get("retellId") || "").trim() || null;
  const agentType = String(formData.get("agentType") || "Generic");
  const voice = String(formData.get("voice") || "").trim() || null;
  const phone = String(formData.get("phone") || "").trim() || null;
  const phoneDisplay = String(formData.get("phoneDisplay") || "").trim() || null;
  const isDefaultOutbound = String(formData.get("isDefaultOutbound") || "false") === "true";
  if (!name) throw new Error("name required");

  await prisma.$transaction(async (tx) => {
    if (isDefaultOutbound) {
      await tx.retellAgent.updateMany({ data: { isDefaultOutbound: false }, where: { isDefaultOutbound: true } });
    }
    await tx.retellAgent.create({
      data: { name, retellId, agentType, voice, phone, phoneDisplay, isDefaultOutbound },
    });
  });
  revalidatePath("/settings/retell");
}

export async function updateAgentAction(formData: FormData) {
  await requireRole(["ADMIN"]);
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("id required");
  const name = String(formData.get("name") || "").trim();
  const retellId = String(formData.get("retellId") || "").trim() || null;
  const agentType = String(formData.get("agentType") || "Generic");
  const voice = String(formData.get("voice") || "").trim() || null;
  const phone = String(formData.get("phone") || "").trim() || null;
  const phoneDisplay = String(formData.get("phoneDisplay") || "").trim() || null;
  const isDefaultOutbound = String(formData.get("isDefaultOutbound") || "false") === "true";

  await prisma.$transaction(async (tx) => {
    if (isDefaultOutbound) {
      await tx.retellAgent.updateMany({ data: { isDefaultOutbound: false }, where: { isDefaultOutbound: true } });
    }
    await tx.retellAgent.update({
      where: { id },
      data: { name, retellId, agentType, voice, phone, phoneDisplay, isDefaultOutbound },
    });
  });
  revalidatePath("/settings/retell");
}

export async function deleteAgentAction(formData: FormData) {
  await requireRole(["ADMIN"]);
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("id required");
  await prisma.retellAgent.delete({ where: { id } });
  revalidatePath("/settings/retell");
}

export async function setDefaultOutboundAction(formData: FormData) {
  await requireRole(["ADMIN"]);
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("id required");
  await prisma.$transaction(async (tx) => {
    await tx.retellAgent.updateMany({ data: { isDefaultOutbound: false }, where: { isDefaultOutbound: true } });
    await tx.retellAgent.update({ where: { id }, data: { isDefaultOutbound: true } });
  });
  revalidatePath("/settings/retell");
}

export async function importAgentsCsvAction(formData: FormData) {
  await requireRole(["ADMIN"]);
  const csv = String(formData.get("csv") || "");
  if (!csv.trim()) return;
  const lines = csv.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!lines.length) return;
  const header = lines.shift()!;
  const cols = header.split(",").map((c) => c.trim().toLowerCase());
  const indexOf = (name: string) => cols.indexOf(name.toLowerCase());

  const idx = {
    name: indexOf("name"),
    retellId: indexOf("retellid"),
    agentType: indexOf("agenttype"),
    voice: indexOf("voice"),
    phone: indexOf("phone"),
    phoneDisplay: indexOf("phonedisplay"),
    isDefaultOutbound: indexOf("isdefaultoutbound"),
  };

  await prisma.$transaction(async (tx) => {
    for (const line of lines) {
      const parts = line.split(",");
      const name = (idx.name >= 0 ? parts[idx.name] : "").trim();
      if (!name) continue;
      const retellId = idx.retellId >= 0 ? parts[idx.retellId]?.trim() || null : null;
      const agentType = idx.agentType >= 0 ? parts[idx.agentType]?.trim() || "Generic" : "Generic";
      const voice = idx.voice >= 0 ? parts[idx.voice]?.trim() || null : null;
      const phone = idx.phone >= 0 ? parts[idx.phone]?.trim() || null : null;
      const phoneDisplay = idx.phoneDisplay >= 0 ? parts[idx.phoneDisplay]?.trim() || null : null;
      const isDefaultOutbound = idx.isDefaultOutbound >= 0 ? /^true|1$/i.test(parts[idx.isDefaultOutbound]?.trim() || "") : false;

      // If a default is flagged, reset others first
      if (isDefaultOutbound) {
        await tx.retellAgent.updateMany({ data: { isDefaultOutbound: false }, where: { isDefaultOutbound: true } });
      }

      await tx.retellAgent.upsert({
        where: { name },
        create: { name, retellId, agentType, voice, phone, phoneDisplay, isDefaultOutbound },
        update: { retellId, agentType, voice, phone, phoneDisplay, isDefaultOutbound },
      });
    }
  });
  revalidatePath("/settings/retell");
}
