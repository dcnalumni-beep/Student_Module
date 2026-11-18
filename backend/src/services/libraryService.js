/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Library Circulation Service
 *
 * Implements book cataloging, borrowing quotas (Student: 3, Faculty: 6),
 * atomic copy reservation, return processing, and overdue fine calculation.
 */

const libraryBookRepository = require('../repositories/libraryBookRepository');
const libraryTransactionRepository = require('../repositories/libraryTransactionRepository');
const userRepository = require('../repositories/userRepository');
const auditRepository = require('../repositories/auditRepository');
const { withTransaction } = require('../config/database');
const { BadRequestError, NotFoundError, ConflictError } = require('../utils/errors');

const FINE_RATE_PER_DAY = 5.00; // INR per day overdue

// -----------------------------------------------------------------------------
// 1. BOOK CATALOG OPERATIONS
// -----------------------------------------------------------------------------

async function createBook(data, actorUserId, ipAddress = '127.0.0.1') {
  const existing = await libraryBookRepository.findByIsbn(data.isbn);
  if (existing && !existing.deleted_at) {
    throw new ConflictError(`A book with ISBN [${data.isbn}] is already registered in the catalog.`);
  }

  const payload = {
    ...data,
    availableCopies: data.availableCopies !== undefined ? data.availableCopies : data.totalCopies
  };

  if (payload.availableCopies > payload.totalCopies) {
    throw new BadRequestError('Available copies cannot exceed total copies.');
  }

  const id = await libraryBookRepository.create(payload);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'LIBRARY_BOOK_CREATE',
    entityType: 'LIBRARY_BOOK',
    entityId: id,
    ipAddress,
    details: {
      isbn: data.isbn,
      title: data.title,
      totalCopies: payload.totalCopies
    }
  });

  return await libraryBookRepository.findById(id);
}

async function getBookById(id) {
  const book = await libraryBookRepository.findById(id);
  if (!book) throw new NotFoundError('Library Book');
  return book;
}

async function listBooks(filter) {
  return await libraryBookRepository.list(filter);
}

async function updateBook(id, data, actorUserId, ipAddress = '127.0.0.1') {
  const book = await libraryBookRepository.findById(id);
  if (!book) throw new NotFoundError('Library Book');

  const total = data.totalCopies !== undefined ? parseInt(data.totalCopies, 10) : book.total_copies;
  const available = data.availableCopies !== undefined ? parseInt(data.availableCopies, 10) : book.available_copies;

  if (available > total) {
    throw new BadRequestError('Available copies cannot exceed total copies.');
  }

  const payload = {
    title: data.title || book.title,
    author: data.author || book.author,
    publisher: data.publisher !== undefined ? data.publisher : book.publisher,
    edition: data.edition !== undefined ? data.edition : book.edition,
    departmentId: data.departmentId !== undefined ? data.departmentId : book.department_id,
    rackLocation: data.rackLocation !== undefined ? data.rackLocation : book.rack_location,
    totalCopies: total,
    availableCopies: available
  };

  await libraryBookRepository.update(id, payload);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'LIBRARY_BOOK_UPDATE',
    entityType: 'LIBRARY_BOOK',
    entityId: id,
    ipAddress,
    details: {
      title: payload.title,
      totalCopies: total,
      availableCopies: available
    }
  });

  return await libraryBookRepository.findById(id);
}

async function deleteBook(id, actorUserId, ipAddress = '127.0.0.1') {
  const book = await libraryBookRepository.findById(id);
  if (!book) throw new NotFoundError('Library Book');

  if (book.available_copies < book.total_copies) {
    const checkedOutCount = book.total_copies - book.available_copies;
    throw new ConflictError(
      `Cannot delete book while ${checkedOutCount} copy/copies are currently loaned out.`
    );
  }

  await libraryBookRepository.softDelete(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'LIBRARY_BOOK_DELETE',
    entityType: 'LIBRARY_BOOK',
    entityId: id,
    ipAddress,
    details: { isbn: book.isbn, title: book.title }
  });

  return { message: 'Book successfully deleted from library catalog.' };
}

// -----------------------------------------------------------------------------
// 2. BOOK CIRCULATION & LOAN LIFECYCLE
// -----------------------------------------------------------------------------

async function issueLoan(data, actorUserId, ipAddress = '127.0.0.1') {
  return await withTransaction(async (connection) => {
    const book = await libraryBookRepository.findById(data.bookId, connection);
    if (!book) throw new NotFoundError('Library Book');

    if (book.available_copies <= 0) {
      throw new BadRequestError(`No copies of "${book.title}" are currently available for checkout.`);
    }

    const user = await userRepository.findById(data.userId);
    if (!user) throw new NotFoundError('User');

    // Determine role borrowing limits
    let maxLoans = 3; // Default student
    if (user.role_code === 'FACULTY') {
      maxLoans = 6;
    } else if (user.role_code !== 'STUDENT') {
      maxLoans = 2; // Staff / Other
    }

    const currentActiveLoans = await libraryTransactionRepository.countActiveLoansByUser(
      data.userId,
      connection
    );

    if (currentActiveLoans >= maxLoans) {
      throw new BadRequestError(
        `Borrowing quota exceeded for ${user.first_name} ${user.last_name}. Allowed max is ${maxLoans} active books (Current: ${currentActiveLoans}).`
      );
    }

    // Check if user already holds an active copy of this exact book
    const alreadyHolding = await libraryTransactionRepository.hasActiveLoan(
      data.bookId,
      data.userId,
      connection
    );
    if (alreadyHolding) {
      throw new ConflictError('User already has an active loan checked out for this book.');
    }

    // Determine due date (Default: 14 days from today)
    let dueDate = data.dueDate;
    if (!dueDate) {
      const loanDays = data.loanDays || 14;
      const d = new Date();
      d.setDate(d.getDate() + loanDays);
      dueDate = d.toISOString().split('T')[0];
    }

    // Decrement physical inventory
    const decremented = await libraryBookRepository.decrementAvailableCopies(book.id, connection);
    if (!decremented) {
      throw new ConflictError('Concurrent book checkout clash. Copy no longer available.');
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const transactionId = await libraryTransactionRepository.create(
      {
        bookId: book.id,
        userId: data.userId,
        issuedDate: todayStr,
        dueDate,
        fineAmount: 0.00,
        status: 'ISSUED'
      },
      connection
    );

    await auditRepository.recordAudit({
      userId: actorUserId,
      action: 'LIBRARY_BOOK_ISSUE',
      entityType: 'LIBRARY_TRANSACTION',
      entityId: transactionId,
      ipAddress,
      details: {
        bookId: book.id,
        bookTitle: book.title,
        borrowerUserId: data.userId,
        dueDate
      }
    });

    return await libraryTransactionRepository.findById(transactionId, connection);
  });
}

async function returnLoan(transactionId, data, actorUserId, ipAddress = '127.0.0.1') {
  return await withTransaction(async (connection) => {
    const loan = await libraryTransactionRepository.findById(transactionId, connection);
    if (!loan) throw new NotFoundError('Library Loan Transaction');

    if (loan.status === 'RETURNED') {
      throw new BadRequestError('This book loan has already been marked as returned.');
    }

    const returnedDateStr = data.returnedDate || new Date().toISOString().split('T')[0];
    const returnDateObj = new Date(returnedDateStr);
    const dueDateObj = new Date(loan.due_date);

    let fineAmount = 0.00;
    if (returnDateObj > dueDateObj) {
      const diffTime = returnDateObj.getTime() - dueDateObj.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 0 && !data.fineWaived) {
        fineAmount = diffDays * FINE_RATE_PER_DAY;
      }
    }

    // Increment inventory copies
    await libraryBookRepository.incrementAvailableCopies(loan.book_id, connection);

    // Update transaction
    await libraryTransactionRepository.recordReturn(
      loan.id,
      {
        returnedDate: returnedDateStr,
        fineAmount: fineAmount.toFixed(2),
        status: 'RETURNED'
      },
      connection
    );

    await auditRepository.recordAudit({
      userId: actorUserId,
      action: 'LIBRARY_BOOK_RETURN',
      entityType: 'LIBRARY_TRANSACTION',
      entityId: loan.id,
      ipAddress,
      details: {
        bookId: loan.book_id,
        borrowerUserId: loan.user_id,
        fineAmount: fineAmount.toFixed(2),
        returnedDate: returnedDateStr
      }
    });

    return await libraryTransactionRepository.findById(loan.id, connection);
  });
}

async function getActiveLoans(options) {
  return await libraryTransactionRepository.listActiveLoans(options);
}

async function getUserLoans(userId) {
  return await libraryTransactionRepository.listUserLoans(userId);
}

async function getLoanById(id) {
  const loan = await libraryTransactionRepository.findById(id);
  if (!loan) throw new NotFoundError('Library Loan Transaction');
  return loan;
}

module.exports = {
  createBook,
  getBookById,
  listBooks,
  updateBook,
  deleteBook,
  issueLoan,
  returnLoan,
  getActiveLoans,
  getUserLoans,
  getLoanById
};

