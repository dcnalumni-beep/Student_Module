import React from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { StudentProfileView } from '../students/StudentProfileView';

export function StudentProfileModal({ student, department, isOpen, onClose }) {
  if (!isOpen || !student) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={`Student Profile — ${student.name}`}
      description={`USN: ${student.usn || '—'} • ${department?.name || student.deptName || 'Department Record'}`}
      footer={
        <Button variant="outline" size="sm" onClick={onClose}>
          Close
        </Button>
      }
    >
      <StudentProfileView student={student} department={department} onCloseModal={onClose} />
    </Modal>
  );
}

export default StudentProfileModal;
