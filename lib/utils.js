// Utility functions for FeeFlow

export function formatCurrency(amount) {
  if (amount === undefined || amount === null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function getStudentPaidAmount(studentId, payments) {
  return payments
    .filter(p => p.studentId === studentId)
    .reduce((sum, p) => sum + (p.amountPaid || 0), 0);
}

export function getStudentStatus(student, payments, feeStructures) {
  const paid = getStudentPaidAmount(student.id, payments);
  const total = student.totalFee;
  if (paid >= total) return 'paid';

  const structure = feeStructures.find(f => f.id === student.feeStructureId);
  if (!structure) return paid > 0 ? 'partial' : 'pending';

  // Use a fixed demo date so overdue logic works with dummy data
  const today = new Date('2024-12-15T00:00:00Z');
  const studentPayments = payments.filter(p => p.studentId === student.id);
  const paidInstallments = new Set(studentPayments.map(p => p.installmentNo));

  let isOverdue = false;
  for (const inst of structure.installments) {
    if (!paidInstallments.has(inst.no)) {
      const due = new Date(inst.dueDate);
      if (due < today) {
        isOverdue = true;
        break;
      }
    }
  }

  if (isOverdue) return 'overdue';
  if (paid > 0) return 'partial';
  return 'pending';
}

export function computeDashboardAnalytics(students, payments, feeStructures) {
  const totalStudents = students.length;
  const totalFeesDue = students.reduce((sum, s) => sum + s.totalFee, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amountPaid, 0);
  const pendingAmount = totalFeesDue - totalCollected;

  const statuses = students.map(s => getStudentStatus(s, payments, feeStructures));
  const paidStudents = statuses.filter(s => s === 'paid').length;
  const unpaidStudents = statuses.filter(s => s !== 'paid').length;
  const overdueStudents = statuses.filter(s => s === 'overdue').length;

  // Monthly collection - anchor to latest payment for demo purposes
  const monthlyData = [];
  const paymentDates = payments.map(p => new Date(p.date).getTime()).filter(t => !isNaN(t));
  const latestDate = paymentDates.length > 0 ? new Date(Math.max(...paymentDates)) : new Date();

  for (let i = 8; i >= 0; i--) {
    const d = new Date(latestDate.getFullYear(), latestDate.getMonth() - i, 1);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const amount = payments
      .filter(p => p.date && p.date.startsWith(monthKey))
      .reduce((sum, p) => sum + p.amountPaid, 0);
    monthlyData.push({
      month: d.toLocaleString('en-IN', { month: 'short' }),
      amount,
    });
  }

  // Status distribution for pie
  const statusCounts = {
    paid: statuses.filter(s => s === 'paid').length,
    partial: statuses.filter(s => s === 'partial').length,
    overdue: statuses.filter(s => s === 'overdue').length,
    pending: statuses.filter(s => s === 'pending').length,
  };

  // Upcoming installments (next 30 days) - use demo date
  const today = new Date('2024-12-15T00:00:00Z');
  const in30 = new Date('2024-12-15T00:00:00Z');
  in30.setDate(in30.getDate() + 30);
  let upcomingCount = 0;

  for (const student of students) {
    const structure = feeStructures.find(f => f.id === student.feeStructureId);
    if (!structure) continue;
    const paidNos = new Set(payments.filter(p => p.studentId === student.id).map(p => p.installmentNo));
    for (const inst of structure.installments) {
      if (!paidNos.has(inst.no)) {
        const due = new Date(inst.dueDate);
        if (due >= today && due <= in30) upcomingCount++;
      }
    }
  }

  return {
    totalStudents,
    totalCollected,
    pendingAmount,
    paidStudents,
    unpaidStudents,
    overdueStudents,
    upcomingCount,
    monthlyData,
    statusCounts,
  };
}

export function getInstallmentStatus(installmentNo, studentId, payments, feeStructure) {
  const paid = payments.find(
    p => p.studentId === studentId && p.installmentNo === installmentNo
  );
  if (paid) return { status: 'paid', payment: paid };

  if (!feeStructure) return { status: 'pending', payment: null };
  const inst = feeStructure.installments.find(i => i.no === installmentNo);
  if (!inst) return { status: 'pending', payment: null };

  const due = new Date(inst.dueDate);
  const today = new Date();
  if (due < today) return { status: 'overdue', payment: null };
  return { status: 'pending', payment: null };
}

export function generateId(prefix, existingIds) {
  const nums = existingIds
    .filter(id => id.startsWith(prefix))
    .map(id => parseInt(id.replace(prefix, ''), 10))
    .filter(n => !isNaN(n));
  const max = nums.length > 0 ? Math.max(...nums) : 0;
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

export function getUpcomingInstallments(students, payments, feeStructures, days = 30) {
  const today = new Date('2024-12-15T00:00:00Z');
  const future = new Date('2024-12-15T00:00:00Z');
  future.setDate(future.getDate() + days);
  const results = [];

  for (const student of students) {
    const structure = feeStructures.find(f => f.id === student.feeStructureId);
    if (!structure) continue;
    const paidNos = new Set(payments.filter(p => p.studentId === student.id).map(p => p.installmentNo));
    for (const inst of structure.installments) {
      if (!paidNos.has(inst.no)) {
        const due = new Date(inst.dueDate);
        if (due >= today && due <= future) {
          results.push({ student, inst, daysLeft: Math.ceil((due - today) / 86400000) });
        }
      }
    }
  }
  return results.sort((a, b) => a.daysLeft - b.daysLeft);
}

export function getOverdueInstallments(students, payments, feeStructures) {
  const today = new Date('2024-12-15T00:00:00Z');
  const results = [];

  for (const student of students) {
    const structure = feeStructures.find(f => f.id === student.feeStructureId);
    if (!structure) continue;
    const paidNos = new Set(payments.filter(p => p.studentId === student.id).map(p => p.installmentNo));
    for (const inst of structure.installments) {
      if (!paidNos.has(inst.no)) {
        const due = new Date(inst.dueDate);
        if (due < today) {
          results.push({ student, inst, daysOverdue: Math.ceil((today - due) / 86400000) });
        }
      }
    }
  }
  return results.sort((a, b) => b.daysOverdue - a.daysOverdue);
}
