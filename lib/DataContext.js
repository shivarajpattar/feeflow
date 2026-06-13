'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import rawDb from '@/data/db.json';
import { generateId, getStudentStatus } from '@/lib/utils';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [feeStructures, setFeeStructures] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [settings, setSettings] = useState({});
  const [dateFilter, setDateFilter] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('feeflow_db');
      if (saved) {
        const db = JSON.parse(saved);
        setStudents(db.students || rawDb.students);
        setPayments(db.payments || rawDb.payments);
        setFeeStructures(db.feeStructures || rawDb.feeStructures);
        setNotifications(db.notifications || rawDb.notifications);
        setSettings(db.settings || rawDb.settings);
      } else {
        setStudents(rawDb.students);
        setPayments(rawDb.payments);
        setFeeStructures(rawDb.feeStructures);
        setNotifications(rawDb.notifications);
        setSettings(rawDb.settings);
      }
    } catch {
      setStudents(rawDb.students);
      setPayments(rawDb.payments);
      setFeeStructures(rawDb.feeStructures);
      setNotifications(rawDb.notifications);
      setSettings(rawDb.settings);
    }
    setIsLoaded(true);
  }, []);

  const persist = useCallback((s, p, fs, n, st) => {
    localStorage.setItem('feeflow_db', JSON.stringify({
      students: s, payments: p, feeStructures: fs, notifications: n, settings: st,
    }));
  }, []);

  // Students
  const addStudent = useCallback((studentData) => {
    const id = generateId('STU', students.map(s => s.id));
    const newStudent = { ...studentData, id, status: 'pending' };
    const next = [...students, newStudent];
    setStudents(next);
    persist(next, payments, feeStructures, notifications, settings);
    return newStudent;
  }, [students, payments, feeStructures, notifications, settings, persist]);

  const updateStudent = useCallback((id, data) => {
    const next = students.map(s => s.id === id ? { ...s, ...data } : s);
    setStudents(next);
    persist(next, payments, feeStructures, notifications, settings);
  }, [students, payments, feeStructures, notifications, settings, persist]);

  const deleteStudent = useCallback((id) => {
    const nextStudents = students.filter(s => s.id !== id);
    const nextPayments = payments.filter(p => p.studentId !== id);
    setStudents(nextStudents);
    setPayments(nextPayments);
    persist(nextStudents, nextPayments, feeStructures, notifications, settings);
  }, [students, payments, feeStructures, notifications, settings, persist]);

  // Payments
  const addPayment = useCallback((paymentData) => {
    const id = generateId('PAY', payments.map(p => p.id));
    const newPayment = { ...paymentData, id };
    const nextPayments = [...payments, newPayment];

    // Recalculate student status
    const newStatus = getStudentStatus(
      students.find(s => s.id === paymentData.studentId),
      nextPayments,
      feeStructures
    );
    const nextStudents = students.map(s =>
      s.id === paymentData.studentId ? { ...s, status: newStatus } : s
    );

    setPayments(nextPayments);
    setStudents(nextStudents);
    persist(nextStudents, nextPayments, feeStructures, notifications, settings);
    return newPayment;
  }, [payments, students, feeStructures, notifications, settings, persist]);

  // Fee Structures
  const addFeeStructure = useCallback((data) => {
    const id = generateId('FS', feeStructures.map(f => f.id));
    const newFS = { ...data, id };
    const next = [...feeStructures, newFS];
    setFeeStructures(next);
    persist(students, payments, next, notifications, settings);
    return newFS;
  }, [feeStructures, students, payments, notifications, settings, persist]);

  const updateFeeStructure = useCallback((id, data) => {
    const next = feeStructures.map(f => f.id === id ? { ...f, ...data } : f);
    setFeeStructures(next);
    persist(students, payments, next, notifications, settings);
  }, [feeStructures, students, payments, notifications, settings, persist]);

  const deleteFeeStructure = useCallback((id) => {
    const next = feeStructures.filter(f => f.id !== id);
    setFeeStructures(next);
    persist(students, payments, next, notifications, settings);
  }, [feeStructures, students, payments, notifications, settings, persist]);

  // Settings
  const updateSettings = useCallback((data) => {
    const next = { ...settings, ...data };
    setSettings(next);
    persist(students, payments, feeStructures, notifications, next);
  }, [settings, students, payments, feeStructures, notifications, persist]);

  // Reset
  const resetData = useCallback(() => {
    localStorage.removeItem('feeflow_db');
    setStudents(rawDb.students);
    setPayments(rawDb.payments);
    setFeeStructures(rawDb.feeStructures);
    setNotifications(rawDb.notifications);
    setSettings(rawDb.settings);
  }, []);

  return (
    <DataContext.Provider value={{
      students, payments, feeStructures, notifications, settings,
      isLoaded, dateFilter, setDateFilter,
      addStudent, updateStudent, deleteStudent,
      addPayment,
      addFeeStructure, updateFeeStructure, deleteFeeStructure,
      updateSettings, resetData,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
