import express from 'express';
import { db } from '../lib/db.ts';
import { authenticate, authorize, hashPassword } from '../lib/auth.ts';
import multer from 'multer';
import * as xlsx from 'xlsx';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);
router.use(authorize(['admin']));

// Employee Management
router.get('/employees', (req, res) => {
  const employees = db.prepare("SELECT id, username, email, name, department, role FROM users WHERE role = 'employee'").all();
  res.json(employees);
});

router.post('/employees', async (req, res) => {
  const { username, password, email, name, department } = req.body;
  const id = Math.random().toString(36).substring(2, 11);
  const passwordHash = await hashPassword(password);

  try {
    db.prepare("INSERT INTO users (id, username, password_hash, role, email, name, department) VALUES (?, ?, ?, 'employee', ?, ?, ?)")
      .run(id, username, passwordHash, email, name, department);
    res.status(201).json({ id, username, email, name, department });
  } catch (err) {
    res.status(400).json({ message: 'User already exists or invalid data' });
  }
});

router.delete('/employees/:id', (req, res) => {
  try {
    db.prepare("DELETE FROM users WHERE id = ? AND role = 'employee'").run(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Deletion failed' });
  }
});

// Payroll Data Upload
router.post('/upload-payroll', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  try {
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    // Validation & Preview logic
    // Expected headers: EmployeeID, Month, Year, BaseSalary, OT, Bonus, Allowance, Tax, SocialSecurity, Others, PaymentDate
    const processed = data.map((row: any) => {
      const net = (Number(row.BaseSalary) || 0) + 
                  (Number(row.OT) || 0) + 
                  (Number(row.Bonus) || 0) + 
                  (Number(row.Allowance) || 0) - 
                  (Number(row.Tax) || 0) - 
                  (Number(row.SocialSecurity) || 0) - 
                  (Number(row.Others) || 0);
      return { ...row, NetSalary: net };
    });

    res.json({ preview: processed });
  } catch (err) {
    res.status(500).json({ message: 'Failed to process file' });
  }
});

router.post('/save-payroll', (req, res) => {
  const { entries } = req.body;
  const insert = db.prepare(`
    INSERT INTO payslips (id, user_id, month, year, base_salary, ot_pay, bonus, allowance, tax_deduction, social_security, other_deductions, net_salary, payment_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction((rows) => {
    for (const row of rows) {
      const id = Math.random().toString(36).substring(2, 11);
      // Validate employee existence
      const user = db.prepare('SELECT id FROM users WHERE id = ? OR username = ?').get(row.EmployeeID, row.EmployeeID) as any;
      if (!user) throw new Error(`User not found: ${row.EmployeeID}`);

      insert.run(
        id, user.id, row.Month, row.Year, 
        row.BaseSalary, row.OT, row.Bonus, row.Allowance,
        row.Tax, row.SocialSecurity, row.Others, 
        row.NetSalary, row.PaymentDate
      );
    }
  });

  try {
    transaction(entries);
    res.json({ message: 'Payroll saved successfully' });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/stats', (req, res) => {
  const totalEmployees = (db.prepare("SELECT count(*) as count FROM users WHERE role = 'employee'").get() as any).count;
  const monthlyTotal = db.prepare("SELECT sum(net_salary) as total FROM payslips WHERE month = strftime('%m', 'now') AND year = strftime('%Y', 'now')").get() as any;
  
  const history = db.prepare(`
    SELECT month, year, sum(net_salary) as total 
    FROM payslips 
    GROUP BY year, month 
    ORDER BY year DESC, month DESC 
    LIMIT 12
  `).all();

  res.json({ totalEmployees, monthlyTotal: monthlyTotal?.total || 0, history });
});

router.get('/template', (req, res) => {
  const data = [
    { EmployeeID: 'emp-001', Month: 5, Year: 2026, BaseSalary: 50000, OT: 2000, Bonus: 5000, Allowance: 1000, Tax: 2500, SocialSecurity: 750, Others: 0, PaymentDate: '2026-05-30' },
    { EmployeeID: 'emp-001', Month: 4, Year: 2026, BaseSalary: 50000, OT: 1500, Bonus: 0, Allowance: 1000, Tax: 2500, SocialSecurity: 750, Others: 500, PaymentDate: '2026-04-30' }
  ];
  const worksheet = xlsx.utils.json_to_sheet(data);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'Payroll');
  const buf = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=payroll_template.xlsx');
  res.send(buf);
});

export default router;
