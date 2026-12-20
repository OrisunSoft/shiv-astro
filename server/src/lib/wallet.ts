import { prisma } from './prisma.js';

export async function getPointValueRupees(): Promise<number> {
  const row = await prisma.setting.findUnique({ where: { key: 'point_value_rupees' } });
  const parsed = Number(row?.value || row?.valueEn || '10');
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
}

export async function getDefaultConsultationFee(): Promise<number> {
  const row = await prisma.setting.findUnique({ where: { key: 'consultation_fee' } });
  const parsed = Number(row?.value || row?.valueEn || '251');
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 251;
}

export async function creditSalesPoints(
  salesPersonId: number,
  points: number,
  reason: string,
  description?: string
) {
  const rate = await getPointValueRupees();
  const amount = Number((points * rate).toFixed(2));
  return prisma.$transaction(async (tx) => {
    const sales = await tx.salesPerson.update({
      where: { id: salesPersonId },
      data: { walletPoints: { increment: points } },
      select: { id: true, walletPoints: true }
    });
    const txn = await tx.walletTransaction.create({
      data: {
        ownerType: 'SALES',
        salesPersonId,
        type: points >= 0 ? 'CREDIT' : 'DEBIT',
        points,
        amount,
        reason,
        description: description || null
      }
    });
    return { sales, txn };
  });
}

export async function creditExpertPoints(
  expertId: number,
  points: number,
  reason: string,
  description?: string
) {
  const rate = await getPointValueRupees();
  const amount = Number((points * rate).toFixed(2));
  return prisma.$transaction(async (tx) => {
    const expert = await tx.expert.update({
      where: { id: expertId },
      data: { walletPoints: { increment: points } },
      select: { id: true, walletPoints: true }
    });
    const txn = await tx.walletTransaction.create({
      data: {
        ownerType: 'EXPERT',
        expertId,
        type: points >= 0 ? 'CREDIT' : 'DEBIT',
        points,
        amount,
        reason,
        description: description || null
      }
    });
    return { expert, txn };
  });
}

export async function creditCustomerWallet(
  customerId: number,
  amount: number,
  reason: string,
  description?: string
) {
  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.update({
      where: { id: customerId },
      data: { walletBalance: { increment: amount } },
      select: { id: true, walletBalance: true }
    });
    const txn = await tx.walletTransaction.create({
      data: {
        ownerType: 'CUSTOMER',
        customerId,
        type: amount >= 0 ? 'CREDIT' : 'DEBIT',
        points: 0,
        amount,
        reason,
        description: description || null
      }
    });
    return { customer, txn };
  });
}
