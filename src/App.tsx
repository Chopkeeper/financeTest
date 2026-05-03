import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './AuthContext.tsx';
import { LogIn, Users, FileText, Upload, PieChart, LogOut, ChevronRight, Download, Trash2, Plus, AlertCircle, CheckCircle } from 'lucide-react';
import { UserRole, Payslip, User } from './types.ts';
import { motion, AnimatePresence } from 'motion/react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// --- Components ---

function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAdminSetup, setIsAdminSetup] = useState(false);

  // Check if initial admin setup is needed
  useEffect(() => {
    fetch('/api/auth/me').catch(() => {}); // dummy check
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Connection failed');
    }
  };

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/register-initial-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email: 'admin@portal.com', name: 'System Admin' }),
      });
      if (res.ok) {
        setIsAdminSetup(false);
        setError('Admin created. Please login.');
      } else {
        setError('Setup failed');
      }
    } catch (err) {
      setError('Server unreachable');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card w-full max-w-md p-8 shadow-2xl shadow-indigo-100/50"
      >
        <div className="text-center mb-10">
          <div className="bg-indigo-600 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-200">
            <LogIn className="text-white w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome to PayPortal</h2>
          <p className="text-slate-500 mt-2">Secure access to your payroll information</p>
        </div>

        <form onSubmit={isAdminSetup ? handleAdminSetup : handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Username</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all shadow-sm"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all shadow-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          {error && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="bg-rose-50 text-rose-600 p-3 rounded-xl text-sm flex items-center gap-2 border border-rose-100"
            >
              <AlertCircle size={16} />
              {error}
            </motion.div>
          )}

          <button 
            type="submit"
            className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-[0.98]"
          >
            {isAdminSetup ? 'Initialize Portal' : 'Access Portal'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => setIsAdminSetup(!isAdminSetup)}
            className="text-indigo-600 text-sm font-semibold hover:text-indigo-700 underline decoration-indigo-200 underline-offset-4"
          >
            {isAdminSetup ? 'Return to Login' : 'Initial System Setup'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// --- Admin Section ---

function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  
  useEffect(() => {
    fetch('/api/admin/stats', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    .then(r => r.json())
    .then(setStats);
  }, []);

  if (!stats) return <div>Loading...</div>;

  const chartData = {
    labels: stats.history.slice().reverse().map((h: any) => `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][h.month-1]} ${h.year}`),
    datasets: [{
      label: 'Monthly Total',
      data: stats.history.slice().reverse().map((h: any) => h.total),
      backgroundColor: 'rgba(79, 70, 229, 0.1)',
      borderColor: 'rgb(79, 70, 229)',
      borderWidth: 3,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#fff',
      pointBorderColor: 'rgb(79, 70, 229)',
      fill: true
    }]
  };

  return (
    <div className="bento-grid">
      <div className="card col-span-12 md:col-span-4 p-6 bg-slate-900 text-white border-0 flex flex-col justify-between">
        <div>
          <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Growth Engine</span>
          <h3 className="text-lg font-bold mt-1">Total Employees</h3>
        </div>
        <div className="mt-8">
          <div className="text-5xl font-black">{stats.totalEmployees}</div>
          <p className="text-slate-400 text-xs mt-2 flex items-center gap-1">
             Active records in system
          </p>
        </div>
      </div>

      <div className="card col-span-12 md:col-span-8 p-6 bg-indigo-600 text-white border-0">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest">Monthly Burn</span>
            <h3 className="text-lg font-bold mt-1">Current Payroll</h3>
          </div>
          <div className="bg-white/10 p-2 rounded-lg text-xs backdrop-blur-sm">
             {new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </div>
        </div>
        <div className="mt-8 flex items-baseline gap-2">
          <span className="text-indigo-200 text-2xl font-bold">฿</span>
          <span className="text-5xl font-black">{stats.monthlyTotal.toLocaleString()}</span>
        </div>
      </div>

      <div className="card col-span-12 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-800 text-lg">Payroll Trends</h3>
          <div className="text-xs text-slate-400 font-medium">Last 12 Monthly Cycles</div>
        </div>
        <div className="h-[300px]">
           <Bar 
            data={chartData} 
            options={{ 
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                y: { grid: { display: false }, ticks: { font: { size: 10 } } },
                x: { grid: { display: false }, ticks: { font: { size: 10 } } }
              }
            }} 
          />
        </div>
      </div>
    </div>
  );
}

function EmployeeManagement() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newEmp, setNewEmp] = useState({ username: '', password: '', email: '', name: '', department: '' });

  const fetchEmployees = () => {
    fetch('/api/admin/employees', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    .then(r => r.json())
    .then(setEmployees);
  };

  useEffect(fetchEmployees, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/employees', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(newEmp)
    });
    if (res.ok) {
      setShowAdd(false);
      setNewEmp({ username: '', password: '', email: '', name: '', department: '' });
      fetchEmployees();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    await fetch(`/api/admin/employees/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    fetchEmployees();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Manage Employees</h2>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          <Plus size={18} /> Add Employee
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-bottom border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Name</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Department</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {employees.map(emp => (
              <tr key={emp.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{emp.name}</div>
                  <div className="text-xs text-gray-400">ID: {emp.id}</div>
                </td>
                <td className="px-6 py-4 text-gray-600">{emp.department}</td>
                <td className="px-6 py-4 text-gray-600">{emp.email}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(emp.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white p-8 rounded-2xl w-full max-w-md relative"
            >
              <h3 className="text-lg font-bold mb-4">Add New Employee</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <input placeholder="Full Name" required className="w-full p-2 border rounded" value={newEmp.name} onChange={e => setNewEmp({...newEmp, name: e.target.value})} />
                <input placeholder="Username" required className="w-full p-2 border rounded" value={newEmp.username} onChange={e => setNewEmp({...newEmp, username: e.target.value})} />
                <input placeholder="Password" required type="password" className="w-full p-2 border rounded" value={newEmp.password} onChange={e => setNewEmp({...newEmp, password: e.target.value})} />
                <input placeholder="Email" required type="email" className="w-full p-2 border rounded" value={newEmp.email} onChange={e => setNewEmp({...newEmp, email: e.target.value})} />
                <input placeholder="Department" className="w-full p-2 border rounded" value={newEmp.department} onChange={e => setNewEmp({...newEmp, department: e.target.value})} />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded">Save</button>
                  <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-gray-100 py-2 rounded">Cancel</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PayrollUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await fetch('/api/admin/upload-payroll', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setPreview(data.preview);
        setError('');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Upload failed');
    }
  };

  const handleSave = async () => {
    try {
      const res = await fetch('/api/admin/save-payroll', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ entries: preview })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Payroll saved successfully!');
        setPreview([]);
        setFile(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Save failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-2xl border-2 border-dashed border-gray-200 text-center">
        <Upload className="mx-auto text-gray-300 w-12 h-12 mb-4" />
        <h3 className="text-lg font-medium text-gray-900">Upload Salary Data</h3>
        <p className="text-sm text-gray-500 mb-6">Select an Excel (.xlsx) file with payroll components</p>
        
        <div className="flex items-center justify-center gap-4">
          <input type="file" onChange={handleFileChange} className="text-sm" accept=".xlsx,.csv" />
          <button 
            disabled={!file} 
            onClick={handleUpload}
            className="bg-black text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50"
          >
            Process File
          </button>
        </div>
        
        <div 
          onClick={async () => {
            const res = await fetch('/api/admin/template', {
              headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'payroll_template.xlsx';
            a.click();
          }}
          className="mt-4 text-xs text-indigo-500 underline cursor-pointer"
        >
          Download Sample Template
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2"><AlertCircle /> {error}</div>}
      {success && <div className="bg-green-50 text-green-600 p-4 rounded-xl flex items-center gap-2"><CheckCircle /> {success}</div>}

      {preview.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold">Data Preview</h3>
            <button onClick={handleSave} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium">Save All Entries</button>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3">EmployeeID</th>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Base</th>
                  <th className="px-4 py-3">Bonus</th>
                  <th className="px-4 py-3">Tax</th>
                  <th className="px-4 py-3 font-bold">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {preview.map((row, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 font-medium">{row.EmployeeID}</td>
                    <td className="px-4 py-3 text-gray-500">{row.Month}/{row.Year}</td>
                    <td className="px-4 py-3">฿{row.BaseSalary?.toLocaleString()}</td>
                    <td className="px-4 py-3">฿{row.Bonus?.toLocaleString()}</td>
                    <td className="px-4 py-3 text-red-500">-฿{row.Tax?.toLocaleString()}</td>
                    <td className="px-4 py-3 font-bold text-gray-900">฿{row.NetSalary?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Employee Section ---

function EmployeePortal() {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetch('/api/employee/payslips', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    .then(r => r.json())
    .then(setPayslips);
  }, []);

  const latestSlip = payslips?.[0];
  const years = Array.from(new Set(payslips.map(p => p.year)));

  const handleDownload = async (id: string, month: number, year: number) => {
    const res = await fetch(`/api/employee/payslips/${id}/pdf`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payslip_${month}_${year}.pdf`;
    a.click();
  };

  return (
    <div className="bento-grid">
      <div className="col-span-12 flex justify-between items-center mb-2">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Your PayPortal</h2>
        <div className="flex gap-2">
          <select 
            className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold shadow-sm outline-none focus:ring-2 focus:ring-indigo-600"
            value={selectedYear}
            onChange={e => setSelectedYear(Number(e.target.value))}
          >
            {years.length > 0 ? years.map(y => <option key={y} value={y}>{y}</option>) : <option>{new Date().getFullYear()}</option>}
          </select>
        </div>
      </div>

      {latestSlip && (
        <div className="card col-span-12 md:col-span-8 p-8 bg-slate-900 text-white border-0 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <FileText size={120} strokeWidth={1} />
           </div>
           <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <span className="bg-indigo-500 text-xs font-black px-2 py-1 rounded">LATEST</span>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Net Salary — {['Jan','Feb','Mar','Apr','May','Jun','Jul', 'Aug','Sep','Oct','Nov','Dec'][latestSlip.month-1]} {latestSlip.year}</span>
            </div>
            <div className="text-6xl font-black mb-8 leading-none">฿{latestSlip.net_salary.toLocaleString()}</div>
            <div className="flex flex-wrap gap-4">
              <div className="bg-white/5 border border-white/10 px-4 py-3 rounded-2xl backdrop-blur-sm">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Gross</div>
                <div className="font-bold text-lg">฿{latestSlip.base_salary.toLocaleString()}</div>
              </div>
              <div className="bg-white/5 border border-white/10 px-4 py-3 rounded-2xl backdrop-blur-sm">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Tax</div>
                <div className="font-bold text-lg text-rose-400">฿{latestSlip.tax_deduction.toLocaleString()}</div>
              </div>
              <button 
                onClick={() => handleDownload(latestSlip.id, latestSlip.month, latestSlip.year)}
                className="ml-auto bg-white text-slate-900 px-6 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-slate-100 transition-all shadow-xl shadow-white/5 active:scale-95"
              >
                <Download size={20} /> Download PDF
              </button>
            </div>
           </div>
        </div>
      )}

      {latestSlip && (
        <div className="card col-span-12 md:col-span-4 p-8 bg-indigo-600 text-white border-0 flex flex-col">
          <h3 className="font-black text-xs uppercase tracking-widest mb-6 opacity-70">Payment Details</h3>
          <div className="space-y-6 flex-1">
            <div className="flex justify-between items-end border-b border-white/10 pb-4">
               <span className="text-sm font-medium opacity-80">OT Pay</span>
               <span className="text-xl font-black">฿{latestSlip.ot_pay.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-end border-b border-white/10 pb-4">
               <span className="text-sm font-medium opacity-80">Bonus</span>
               <span className="text-xl font-black">฿{latestSlip.bonus.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-end border-b border-white/10 pb-4">
               <span className="text-sm font-medium opacity-80">Payment Date</span>
               <span className="text-xl font-black">{latestSlip.payment_date}</span>
            </div>
          </div>
          <div className="mt-8 bg-black/20 p-4 rounded-2xl text-xs flex items-center gap-3">
             <div className="bg-indigo-400 p-2 rounded-lg">🚀</div>
             <span>Your total yearly earnings are on track!</span>
          </div>
        </div>
      )}

      <div className="card col-span-12 p-8">
        <h3 className="font-black text-slate-900 text-lg mb-6">Historical Record</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-100">
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                <th className="pb-4">Period</th>
                <th className="pb-4">Status</th>
                <th className="pb-4">Base</th>
                <th className="pb-4">Deductions</th>
                <th className="pb-4 text-right">Net Salary</th>
                <th className="pb-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {payslips.filter(p => p.year === selectedYear).map(p => (
                <tr key={p.id} className="group hover:bg-slate-50/50 transition-all">
                  <td className="py-5">
                    <span className="font-bold text-slate-900">{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][p.month-1]}</span>
                    <span className="ml-2 text-slate-400">{p.year}</span>
                  </td>
                  <td>
                    <span className="px-3 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700">COMPLETED</span>
                  </td>
                  <td className="py-5 font-medium text-slate-600">฿{p.base_salary.toLocaleString()}</td>
                  <td className="py-5 font-medium text-rose-500">-฿{(p.tax_deduction + p.social_security + p.other_deductions).toLocaleString()}</td>
                  <td className="py-5 text-right font-black text-slate-900">฿{p.net_salary.toLocaleString()}</td>
                  <td className="py-5 text-right">
                    <button 
                      onClick={() => handleDownload(p.id, p.month, p.year)}
                      className="text-slate-400 hover:text-indigo-600 transition-colors"
                    >
                      <Download size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {payslips.filter(p => p.year === selectedYear).length === 0 && (
          <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">No Records Found</p>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Layout ---

function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const adminMenu = [
    { id: 'dashboard', icon: PieChart, label: 'Overview', component: AdminDashboard },
    { id: 'employees', icon: Users, label: 'Employees', component: EmployeeManagement },
    { id: 'payroll', icon: Upload, label: 'Bulk Upload', component: PayrollUpload },
  ];

  const employeeMenu = [
    { id: 'history', icon: FileText, label: 'My Payslips', component: EmployeePortal },
  ];

  const menu = user?.role === UserRole.ADMIN ? adminMenu : employeeMenu;
  const ActiveComponent = menu.find(m => m.id === activeTab)?.component || menu[0].component;

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 hidden md:flex flex-col">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-xl shadow-lg shadow-indigo-100">P</div>
            <span className="font-black text-slate-800 text-xl tracking-tight">PayPortal</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {menu.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-black transition-all ${
                activeTab === item.id 
                  ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
                  : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="flex items-center gap-4 mb-6">
             <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-400 text-lg border-2 border-white shadow-sm">
                {user?.name.charAt(0)}
             </div>
             <div className="flex-1 min-w-0">
               <div className="font-black text-slate-900 text-sm truncate">{user?.name}</div>
               <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{user?.role}</div>
             </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-xs font-black text-slate-500 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all"
          >
            <LogOut size={16} /> SIGN OUT
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 md:p-12">
        <div className="max-w-6xl mx-auto">
          <header className="flex justify-between items-center mb-10">
             <h1 className="text-3xl font-black text-slate-900 tracking-tight">
               {user?.role === UserRole.ADMIN ? 'Admin Station' : `Welcome, ${user?.name.split(' ')[0]}`}
             </h1>
             <div className="text-[10px] font-black text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase tracking-tighter shadow-inner">
                {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
             </div>
          </header>
          
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <ActiveComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// --- App Root ---

function Shell() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen flex items-center justify-center"><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" /></div>;

  return user ? <Layout><></></Layout> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
