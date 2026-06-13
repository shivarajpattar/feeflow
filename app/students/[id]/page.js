'use client';
import { useParams, useRouter } from 'next/navigation';
import { useData } from '@/lib/DataContext';
import { formatCurrency, formatDate, getStudentPaidAmount, getStudentStatus, getInstallmentStatus } from '@/lib/utils';
import { ArrowLeft, Phone, MapPin, BookOpen, Calendar, CreditCard, User, Plus, Mail } from 'lucide-react';
import { useState } from 'react';
import PaymentFormModal from '@/components/PaymentFormModal';

function StatusBadge({ status }) {
  return <span className={`badge-${status}`}><span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block', marginRight: 5 }} />{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
      <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{value || '—'}</span>
    </div>
  );
}

export default function StudentDetailPage() {
  const { id } = useParams();
  const { students, payments, feeStructures } = useData();
  const router = useRouter();
  const [payModal, setPayModal] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState(null);

  const student = students.find(s => s.id === id);
  if (!student) return (
    <div className="page-container" style={{ textAlign: 'center', paddingTop: 80 }}>
      <h2 style={{ color: 'var(--text-muted)' }}>Student not found</h2>
      <button onClick={() => router.back()} className="btn-primary" style={{ marginTop: 20 }}>Go Back</button>
    </div>
  );

  const feeStructure = feeStructures.find(f => f.id === student.feeStructureId);
  const paidAmount = getStudentPaidAmount(student.id, payments);
  const pendingAmount = student.totalFee - paidAmount;
  const status = getStudentStatus(student, payments, feeStructures);
  const paidPercent = Math.min(100, Math.round((paidAmount / student.totalFee) * 100));
  const studentPayments = payments.filter(p => p.studentId === student.id);

  return (
    <div className="page-container">
      <button onClick={() => router.back()} className="btn-secondary" style={{ marginBottom: 18, padding: '7px 14px', fontSize: 13 }}>
        <ArrowLeft size={14} /> Back
      </button>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: '#1C1C1C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: 'white' }}>
            {student.name.charAt(0)}
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>{student.name}</h2>
            <div style={{ display: 'flex', gap: 8, marginTop: 5 }}>
              <span style={{ background: '#F4F4F5', color: 'var(--text-secondary)', padding: '2px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{student.course}</span>
              <StatusBadge status={status} />
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'monospace', alignSelf: 'center' }}>{student.id}</span>
            </div>
          </div>
        </div>
        <button className="btn-yellow" onClick={() => setPayModal(true)}>
          <Plus size={15} /> Record Payment
        </button>
      </div>

      <div className="grid-student-profile">
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Personal Info */}
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
              <User size={14} color="var(--yellow-hover)" /> Personal Info
            </h3>
            <InfoRow label="Mobile" value={student.mobile} />
            <InfoRow label="Email" value={student.email} />
            <InfoRow label="Parent Name" value={student.parentName} />
            <InfoRow label="Parent Mobile" value={student.parentMobile} />
            <InfoRow label="Address" value={student.address} />
            <InfoRow label="Admission Date" value={formatDate(student.admissionDate)} />
          </div>

          {/* Fee Summary */}
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 7 }}>
              <CreditCard size={14} color="var(--yellow-hover)" /> Fee Summary
            </h3>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Collection Progress</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--yellow-hover)' }}>{paidPercent}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${paidPercent}%` }} />
              </div>
            </div>
            {[
              ['Total Fee', formatCurrency(student.totalFee), 'var(--text-primary)'],
              ['Paid', formatCurrency(paidAmount), '#059669'],
              ['Pending', formatCurrency(pendingAmount), pendingAmount > 0 ? '#DC2626' : 'var(--text-muted)'],
            ].map(([label, val, color]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{label}</span>
                <span style={{ fontSize: 14, fontWeight: 700, color }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Installment Schedule */}
          {feeStructure && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <BookOpen size={14} color="var(--yellow-hover)" /> Installment Schedule
                </h3>
              </div>
              <div className="table-responsive">
              <table className="data-table">
                <thead><tr><th>#</th><th>Label</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Paid On</th><th>Method</th><th>Action</th></tr></thead>
                <tbody>
                  {feeStructure.installments.map(inst => {
                    const { status: iStatus, payment } = getInstallmentStatus(inst.no, student.id, payments, feeStructure);
                    return (
                      <tr key={inst.no}>
                        <td style={{ fontWeight: 700 }}>#{inst.no}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{inst.label}</td>
                        <td style={{ fontSize: 12.5 }}>{formatDate(inst.dueDate)}</td>
                        <td style={{ fontWeight: 700 }}>{formatCurrency(inst.amount)}</td>
                        <td><StatusBadge status={iStatus} /></td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{payment ? formatDate(payment.date) : '—'}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{payment?.method || '—'}</td>
                        <td>
                          {iStatus !== 'paid' && (
                            <button className="btn-yellow" style={{ padding: '5px 12px', fontSize: 12 }} onClick={() => { setSelectedInstallment(inst.no); setPayModal(true); }}>Pay</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {/* Payment History */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-light)' }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
                <CreditCard size={14} color="var(--yellow-hover)" /> Payment History
              </h3>
            </div>
            {studentPayments.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No payments recorded yet</div>
            ) : (
              <div className="table-responsive">
              <table className="data-table">
                <thead><tr><th>Payment ID</th><th>Installment</th><th>Amount</th><th>Date</th><th>Method</th><th>Remarks</th></tr></thead>
                <tbody>
                  {studentPayments.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)' }}>{p.id}</td>
                      <td>Installment #{p.installmentNo}</td>
                      <td style={{ color: '#059669', fontWeight: 700 }}>{formatCurrency(p.amountPaid)}</td>
                      <td style={{ fontSize: 12.5 }}>{formatDate(p.date)}</td>
                      <td><span style={{ background: '#F4F4F5', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{p.method}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{p.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {payModal && <PaymentFormModal studentId={student.id} defaultInstallment={selectedInstallment} feeStructure={feeStructure} onClose={() => { setPayModal(false); setSelectedInstallment(null); }} />}
    </div>
  );
}
