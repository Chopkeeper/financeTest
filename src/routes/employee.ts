import express from 'express';
import { db } from '../lib/db.ts';
import { authenticate, AuthRequest } from '../lib/auth.ts';
import PDFDocument from 'pdfkit';

const router = express.Router();

router.use(authenticate);

router.get('/payslips', (req: AuthRequest, res) => {
  const slips = db.prepare('SELECT * FROM payslips WHERE user_id = ? ORDER BY year DESC, month DESC').all(req.user?.id);
  res.json(slips);
});

router.get('/payslips/:id/pdf', (req: AuthRequest, res) => {
  const slip = db.prepare('SELECT * FROM payslips WHERE id = ? AND user_id = ?').get(req.params.id, req.user?.id) as any;
  if (!slip) return res.status(404).send('Payslip not found');

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(slip.user_id) as any;

  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=payslip_${slip.month}_${slip.year}.pdf`);
  doc.pipe(res);

  // PDF Layout
  doc.fontSize(20).text('PAYSLIP', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Date: ${slip.payment_date}`);
  doc.text(`Employee Name: ${user.name}`);
  doc.text(`Employee ID: ${user.id}`);
  doc.text(`Department: ${user.department || 'N/A'}`);
  doc.text(`Period: ${slip.month}/${slip.year}`);
  doc.moveDown();

  doc.text('--------------------------------------------------');
  doc.text('EARNINGS', { underline: true });
  doc.text(`Base Salary: ${slip.base_salary.toLocaleString()} THB`);
  if (slip.ot_pay) doc.text(`OT: ${slip.ot_pay.toLocaleString()} THB`);
  if (slip.bonus) doc.text(`Bonus: ${slip.bonus.toLocaleString()} THB`);
  if (slip.allowance) doc.text(`Allowance: ${slip.allowance.toLocaleString()} THB`);
  
  doc.moveDown();
  doc.text('DEDUCTIONS', { underline: true });
  doc.text(`Tax: ${slip.tax_deduction.toLocaleString()} THB`);
  doc.text(`Social Security: ${slip.social_security.toLocaleString()} THB`);
  if (slip.other_deductions) doc.text(`Others: ${slip.other_deductions.toLocaleString()} THB`);

  doc.moveDown();
  doc.font('Helvetica-Bold').fontSize(14).text(`NET SALARY: ${slip.net_salary.toLocaleString()} THB`);
  doc.font('Helvetica');
  doc.text('--------------------------------------------------');

  doc.fontSize(10).text('Processed by Employee Payroll Portal', { align: 'center' });
  doc.end();
});

export default router;
