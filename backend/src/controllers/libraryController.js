/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Library Circulation Controller
 */

const libraryService = require('../services/libraryService');

async function listBooks(req, res, next) {
  try {
    const { search, departmentId, availableOnly, page, limit } = req.query;
    const result = await libraryService.listBooks({
      search,
      departmentId: departmentId ? parseInt(departmentId, 10) : undefined,
      availableOnly: availableOnly === 'true',
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Library book catalog retrieved.',
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getBook(req, res, next) {
  try {
    const book = await libraryService.getBookById(parseInt(req.params.id, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'Library book details retrieved.',
      data: book,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createBook(req, res, next) {
  try {
    const book = await libraryService.createBook(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Book registered in library catalog successfully.',
      data: book,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateBook(req, res, next) {
  try {
    const book = await libraryService.updateBook(
      parseInt(req.params.id, 10),
      req.body,
      req.user.id,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: 'Library book catalog record updated.',
      data: book,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteBook(req, res, next) {
  try {
    const result = await libraryService.deleteBook(
      parseInt(req.params.id, 10),
      req.user.id,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function issueLoan(req, res, next) {
  try {
    const loan = await libraryService.issueLoan(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Book loaned successfully.',
      data: loan,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function returnLoan(req, res, next) {
  try {
    const loan = await libraryService.returnLoan(
      parseInt(req.params.id, 10),
      req.body,
      req.user.id,
      req.ip
    );
    res.json({
      success: true,
      statusCode: 200,
      message: 'Book loan returned and circulation updated.',
      data: loan,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listActiveLoans(req, res, next) {
  try {
    const { overdueOnly, page, limit } = req.query;
    const result = await libraryService.getActiveLoans({
      overdueOnly: overdueOnly === 'true',
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Active library loans retrieved.',
      data: result.items,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit
      },
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getUserLoans(req, res, next) {
  try {
    const userId = parseInt(req.params.userId, 10);
    const loans = await libraryService.getUserLoans(userId);
    res.json({
      success: true,
      statusCode: 200,
      message: 'User circulation history retrieved.',
      data: loans,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getLoan(req, res, next) {
  try {
    const loan = await libraryService.getLoanById(parseInt(req.params.id, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'Loan record retrieved.',
      data: loan,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  issueLoan,
  returnLoan,
  listActiveLoans,
  getUserLoans,
  getLoan
};

