/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Digital Document Vault Service
 *
 * Implements digital certificate archiving, privacy-preserving document access control,
 * administrative authenticity verification, and immutable audit tracking.
 */

const studentDocumentRepository = require('../repositories/studentDocumentRepository');
const studentRepository = require('../repositories/studentRepository');
const auditRepository = require('../repositories/auditRepository');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

async function uploadDocument(data, actorUserId, ipAddress = '127.0.0.1') {
  const student = await studentRepository.findById(data.studentId);
  if (!student) throw new NotFoundError('Student');

  const payload = {
    studentId: data.studentId,
    documentType: data.documentType,
    filePath: data.filePath,
    fileName: data.fileName,
    mimeType: data.mimeType || 'application/pdf',
    verificationStatus: 'PENDING',
    verifiedByUserId: null
  };

  const id = await studentDocumentRepository.create(payload);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'DOCUMENT_UPLOAD',
    entityType: 'STUDENT_DOCUMENT',
    entityId: id,
    ipAddress,
    details: {
      studentId: data.studentId,
      documentType: data.documentType,
      fileName: data.fileName
    }
  });

  return await studentDocumentRepository.findById(id);
}

async function getDocumentById(id, actorUser, ipAddress = '127.0.0.1') {
  const doc = await studentDocumentRepository.findById(id);
  if (!doc) throw new NotFoundError('Student Document');

  // Privacy verification: A student can only view their own personal credentials
  const roleCode = actorUser.roleCode || actorUser.roleName;
  if (roleCode === 'STUDENT' && doc.user_id !== actorUser.id) {
    throw new ForbiddenError('You are not authorized to view another student’s credentials.');
  }

  await auditRepository.recordAudit({
    userId: actorUser.id,
    action: 'DOCUMENT_READ',
    entityType: 'STUDENT_DOCUMENT',
    entityId: id,
    ipAddress,
    details: {
      documentType: doc.document_type,
      registrationNumber: doc.registration_number
    }
  });

  return doc;
}

async function listStudentDocuments(studentId, actorUser, ipAddress = '127.0.0.1') {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  // Privacy check for student self-access
  const roleCode = actorUser.roleCode || actorUser.roleName;
  if (roleCode === 'STUDENT' && student.user_id !== actorUser.id) {
    throw new ForbiddenError('Access denied. You may only view your own document vault.');
  }

  const documents = await studentDocumentRepository.findByStudentId(studentId);
  return {
    student: {
      id: student.id,
      registrationNumber: student.registration_number,
      fullName: `${student.first_name} ${student.last_name}`
    },
    totalDocuments: documents.length,
    documents
  };
}

async function verifyDocument(id, data, actorUserId, ipAddress = '127.0.0.1') {
  const doc = await studentDocumentRepository.findById(id);
  if (!doc) throw new NotFoundError('Student Document');

  await studentDocumentRepository.updateVerification(
    id,
    data.verificationStatus,
    actorUserId
  );

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'DOCUMENT_VERIFY',
    entityType: 'STUDENT_DOCUMENT',
    entityId: id,
    ipAddress,
    details: {
      previousStatus: doc.verification_status,
      newStatus: data.verificationStatus,
      documentType: doc.document_type,
      remarks: data.remarks || null
    }
  });

  return await studentDocumentRepository.findById(id);
}

async function deleteDocument(id, actorUserId, ipAddress = '127.0.0.1') {
  const doc = await studentDocumentRepository.findById(id);
  if (!doc) throw new NotFoundError('Student Document');

  await studentDocumentRepository.remove(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'DOCUMENT_DELETE',
    entityType: 'STUDENT_DOCUMENT',
    entityId: id,
    ipAddress,
    details: {
      documentType: doc.document_type,
      fileName: doc.file_name
    }
  });

  return { message: 'Document removed from digital vault.' };
}

module.exports = {
  uploadDocument,
  getDocumentById,
  listStudentDocuments,
  verifyDocument,
  deleteDocument
};

