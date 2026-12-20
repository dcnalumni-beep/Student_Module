import React, { useState } from 'react';
import axios from 'axios';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { useNotification } from '../../context/NotificationContext';
import { departmentsList } from './studentsComparisonData';

const INITIAL_FORM = {
  usn: '',
  name: '',
  email: '',
  phone: '',
  gender: 'M',
  dept: 'CSE',
  year: '1',
  section: 'A',
  category: 'REGULAR',
  cgpa: '8.00',
  attendance: '90',
};

export function AddStudentModal({ isOpen, onClose, onStudentAdded }) {
  const { notify } = useNotification();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.usn.trim()) nextErrors.usn = 'USN / Register Number is required.';
    if (!form.name.trim()) nextErrors.name = 'Full student name is required.';
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'Valid institutional email is required.';
    const cgpaNum = parseFloat(form.cgpa);
    if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) nextErrors.cgpa = 'CGPA must be between 0.0 and 10.0.';
    const attNum = parseFloat(form.attendance);
    if (isNaN(attNum) || attNum < 0 || attNum > 100) nextErrors.attendance = 'Attendance must be between 0 and 100%.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const deptObj = departmentsList.find((d) => d.code === form.dept) || departmentsList[0];
    const yearInt = parseInt(form.year, 10);
    const yearTitle = yearInt === 1 ? '1st Year' : yearInt === 2 ? '2nd Year' : '3rd Year';
    const semNum = yearInt === 1 ? 1 : yearInt === 2 ? 3 : 5;
    const cgpaVal = parseFloat(form.cgpa);
    const attVal = parseFloat(form.attendance);
    const isLateral = form.category === 'LATERAL_ENTRY';

    const newStudent = {
      id: `STU-${form.dept.replace('&', '')}-${Date.now().toString().slice(-4)}`,
      usn: form.usn.trim().toUpperCase(),
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim() || '+91 98401 00000',
      gender: form.gender,
      dept: form.dept,
      deptName: deptObj.name,
      year: yearInt,
      yearTitle,
      sem: semNum,
      section: form.section,
      category: form.category,
      categoryLabel: isLateral ? 'Direct Lateral Entry' : 'Regular Admitted',
      cgpa: cgpaVal,
      sgpa: cgpaVal,
      attendance: attVal,
      totalSessions: 200,
      attendedSessions: Math.round((attVal / 100) * 200),
      statutoryEligible: attVal >= 75,
      courseworkScore: Math.round(cgpaVal * 9.5),
      practicalScore: Math.round(cgpaVal * 9.6),
      theoryScore: Math.round(cgpaVal * 9.2),
      catScore: Math.round(cgpaVal * 9.4),
      projectScore: Math.round(cgpaVal * 9.5),
      arrears: cgpaVal < 6.5 ? 1 : 0,
      status: 'ACTIVE',
      standing: cgpaVal >= 8.5 ? 'DISTINCTION' : attVal < 75 ? 'AT_RISK' : 'GOOD',
      standingLabel: cgpaVal >= 8.5 ? "Dean's List" : attVal < 75 ? 'Academic Watchlist' : 'Good Standing',
      radarData: [
        { subject: 'Theory Academics', score: Math.round(cgpaVal * 9.2), benchmark: 82 },
        { subject: 'Practical Labs', score: Math.round(cgpaVal * 9.6), benchmark: 88 },
        { subject: 'Coursework (CIA)', score: Math.round(cgpaVal * 9.5), benchmark: 85 },
        { subject: 'Attendance', score: Math.round(attVal), benchmark: 87 },
        { subject: 'CAT Assessments', score: Math.round(cgpaVal * 9.4), benchmark: 81 },
        { subject: 'Project Work', score: Math.round(cgpaVal * 9.5), benchmark: 86 },
      ],
      strengths: ['Coursework Fundamentals'],
      areasToImprove: [],
    };

    try {
      // Attempt live API call if backend & DB session are active
      await axios.post('/api/v1/students', {
        registrationNumber: newStudent.usn,
        firstName: newStudent.name.split(' ')[0],
        lastName: newStudent.name.split(' ').slice(1).join(' ') || 'Student',
        email: newStudent.email,
      }).catch(() => null);

      onStudentAdded(newStudent);
      notify.success(`Added student ${newStudent.name} (${newStudent.usn}) to directory.`);
      setForm(INITIAL_FORM);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Add Student Record"
      description="Register a new scholar into the institutional student directory."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="add-student-form" variant="primary" size="sm" isLoading={submitting}>
            Save Student
          </Button>
        </>
      }
    >
      <form id="add-student-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="USN / Register Number"
            placeholder="e.g. 26CSE104"
            value={form.usn}
            onChange={(e) => handleChange('usn', e.target.value)}
            error={errors.usn}
            required
          />
          <Input
            label="Full Name"
            placeholder="e.g. Karthik Narayanan"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
            required
          />
          <Input
            label="Institutional Email"
            type="email"
            placeholder="student@institution.edu"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            error={errors.email}
            required
          />
          <Input
            label="Contact Phone"
            placeholder="+91 98401 12345"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
          <Select
            label="Department"
            value={form.dept}
            onChange={(e) => handleChange('dept', e.target.value)}
            options={departmentsList.map((d) => ({ value: d.code, label: `${d.code} — ${d.name}` }))}
          />
          <Select
            label="Academic Year"
            value={form.year}
            onChange={(e) => handleChange('year', e.target.value)}
            options={[
              { value: '1', label: '1st Year (Sem 1)' },
              { value: '2', label: '2nd Year (Sem 3)' },
              { value: '3', label: '3rd Year (Sem 5)' },
            ]}
          />
          <Select
            label="Admission Pathway"
            value={form.category}
            onChange={(e) => handleChange('category', e.target.value)}
            options={[
              { value: 'REGULAR', label: 'Regular Admission (10th Route)' },
              { value: 'LATERAL_ENTRY', label: 'Lateral Entry (Direct 2nd Year)' },
            ]}
          />
          <Select
            label="Gender"
            value={form.gender}
            onChange={(e) => handleChange('gender', e.target.value)}
            options={[
              { value: 'M', label: 'Male' },
              { value: 'F', label: 'Female' },
            ]}
          />
          <Input
            label="Current CGPA (0–10)"
            type="number"
            step="0.01"
            min="0"
            max="10"
            value={form.cgpa}
            onChange={(e) => handleChange('cgpa', e.target.value)}
            error={errors.cgpa}
          />
          <Input
            label="Attendance (%)"
            type="number"
            step="0.1"
            min="0"
            max="100"
            value={form.attendance}
            onChange={(e) => handleChange('attendance', e.target.value)}
            error={errors.attendance}
          />
        </div>
      </form>
    </Modal>
  );
}

export default AddStudentModal;
