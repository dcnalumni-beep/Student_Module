import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, UserX, Trash2, RotateCcw } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { useNotification } from '../../context/NotificationContext';
import { StudentProfileView } from './StudentProfileView';
import { masterStudentsList, departmentsList } from './studentsComparisonData';
import {
  getActiveStudents,
  findRecycledStudent,
  restoreStudentFromRecycleBin,
  subscribeToStudentStore,
} from './studentStore';

export function StudentProfilePage() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotification();
  const [storeVersion, setStoreVersion] = useState(0);

  useEffect(() => subscribeToStudentStore(() => setStoreVersion((v) => v + 1)), []);

  const decoded = decodeURIComponent(studentId || '');

  const recycledEntry = useMemo(() => findRecycledStudent(decoded), [decoded, storeVersion]);

  const student = useMemo(() => {
    if (recycledEntry) return null;
    if (location.state?.student) {
      const candidateKey = String(location.state.student.usn || location.state.student.id || '').toUpperCase();
      if (findRecycledStudent(candidateKey)) return null;
      return location.state.student;
    }

    const allStudents = getActiveStudents(masterStudentsList);
    return allStudents.find(
      (s) => s.id === decoded || s.usn === decoded || String(s.id) === decoded
    );
  }, [decoded, location.state, recycledEntry, storeVersion]);

  const department = useMemo(() => {
    if (!student) return null;
    return departmentsList.find((d) => d.code === student.dept) || departmentsList[0];
  }, [student]);

  if (recycledEntry) {
    const recycledStudent = recycledEntry.student;
    return (
      <div className="space-y-6">
        <PageHeader
          title="Student Record in Recycle Bin"
          subtitle={`${recycledStudent.name} (${recycledStudent.usn}) was soft-deleted and is currently in the Recycle Bin.`}
          breadcrumbs={[
            { label: 'Dashboard', to: '/' },
            { label: 'Students', to: '/students' },
            { label: 'In Recycle Bin' },
          ]}
        >
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>
            Back to Students
          </Button>
        </PageHeader>

        <Card>
          <CardContent className="py-14 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {recycledStudent.name} ({recycledStudent.usn}) is in the Recycle Bin
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Reason: {recycledEntry.reason || 'Removed from active directory'} &bull; Deleted by {recycledEntry.deletedBy}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Button
                variant="primary"
                size="sm"
                icon={RotateCcw}
                onClick={() => {
                  restoreStudentFromRecycleBin(recycledEntry.binId);
                  notify.success(`Restored ${recycledStudent.name} (${recycledStudent.usn}) to Student Directory.`);
                }}
              >
                Restore Student
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/recycle-bin')}>
                Open Recycle Bin
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Student Record Not Found"
          subtitle="The requested student profile could not be located in the active directory."
          breadcrumbs={[
            { label: 'Dashboard', to: '/' },
            { label: 'Students', to: '/students' },
            { label: 'Not Found' },
          ]}
        >
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>
            Back to Students
          </Button>
        </PageHeader>

        <Card>
          <CardContent className="py-16 text-center space-y-3">
            <UserX className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No matching student record
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Verify the student USN or return to the Student Management directory to select a valid record.
            </p>
            <div className="pt-2">
              <Button variant="primary" size="sm" onClick={() => navigate('/students')}>
                Return to Student Directory
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Profile"
        subtitle={`${student.name} (${student.usn}) • ${department?.name || student.deptName || 'Engineering'}`}
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Students', to: '/students' },
          { label: `${student.name} (${student.usn})` },
        ]}
      >
        <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>
          Back to Students
        </Button>
      </PageHeader>

      <StudentProfileView student={student} department={department} />
    </div>
  );
}

export default StudentProfilePage;
