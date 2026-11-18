import React, { useState } from 'react';
import { CreditCard, Plus, ArrowUpRight, ArrowDownLeft, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';

export function FeesPage() {
  const { notify } = useNotification();

  const sampleTransactions = [
    { id: 'TXN-90211', student: 'Aditya Sharma (REG80611)', type: 'TUITION_FEE', amount: '₹45,000.00', method: 'UPI', date: '12 Nov 2026', status: 'COMPLETED' },
    { id: 'TXN-90212', student: 'Sneha Patel (REG80612)', type: 'EXAMINATION_FEE', amount: '₹2,500.00', method: 'NET_BANKING', date: '11 Nov 2026', status: 'COMPLETED' },
    { id: 'TXN-90213', student: 'Rohan Iyer (REG80613)', type: 'LAB_FEE', amount: '₹7,500.00', method: 'CREDIT_CARD', date: '11 Nov 2026', status: 'COMPLETED' },
    { id: 'TXN-90214', student: 'Karan Mehra (REG80615)', type: 'TUITION_FEE', amount: '₹45,000.00', method: 'UPI', date: '10 Nov 2026', status: 'OVERDUE' },
    { id: 'TXN-90215', student: 'Pooja Hegde (REG80614)', type: 'HOSTEL_FEE', amount: '₹32,000.00', method: 'NEFT', date: '09 Nov 2026', status: 'COMPLETED' },
  ];

  const columns = [
    {
      header: 'Receipt / Txn ID',
      accessor: 'id',
      cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span>,
    },
    {
      header: 'Student & USN',
      accessor: 'student',
      cell: ({ value }) => <span className="font-semibold text-slate-800 dark:text-slate-200">{value}</span>,
    },
    {
      header: 'Fee Type',
      accessor: 'type',
      cell: ({ value }) => <Badge variant="neutral">{value.replace('_', ' ')}</Badge>,
    },
    {
      header: 'Amount',
      accessor: 'amount',
      cell: ({ value }) => <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{value}</span>,
    },
    {
      header: 'Payment Channel',
      accessor: 'method',
      cell: ({ value }) => <span className="font-mono text-xs">{value}</span>,
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => (
        <Badge variant={value === 'COMPLETED' ? 'success' : 'danger'} dot size="sm">
          {value}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Fee Management & Double-Entry Ledger"
        subtitle="Manage academic fee schedules, process idempotent payments, and track outstanding collection dues."
        badge={<Badge variant="teal">₹3.48 Cr Realized</Badge>}
      >
        <Button variant="outline" size="sm" icon={FileText} onClick={() => notify.success('Generating reconciliation statement.')}>
          Reconciliation Report
        </Button>
        <Button variant="primary" size="sm" icon={Plus} onClick={() => notify.info('Opening payment collection dialog.')}>
          Collect Fee Payment
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Invoiced Dues"
          value="₹3.89 Cr"
          subtitle="Academic Year 2026-27"
          icon={CreditCard}
          color="brand"
        />
        <StatCard
          title="Collected Revenue"
          value="₹3.48 Cr"
          subtitle="89.4% realization rate"
          icon={ArrowDownLeft}
          color="emerald"
        />
        <StatCard
          title="Outstanding Defaulters"
          value="₹41.20 L"
          subtitle="184 student accounts pending"
          icon={AlertCircle}
          color="amber"
        />
        <StatCard
          title="Concessions Granted"
          value="₹24.50 L"
          subtitle="Merit & sports scholarships"
          icon={ArrowUpRight}
          color="purple"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Financial Transactions & Settlements</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={sampleTransactions}
            searchPlaceholder="Search by receipt ID, student USN, or payment channel..."
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default FeesPage;

