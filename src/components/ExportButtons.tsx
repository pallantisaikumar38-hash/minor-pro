import React from 'react';
import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { Task } from '../types';

interface ExportButtonsProps {
  tasks: Task[];
  studentName?: string;
}

export default function ExportButtons({ tasks, studentName = 'Student' }: ExportButtonsProps) {
  
  // 1. Export tasks as CSV
  const exportToCSV = () => {
    if (tasks.length === 0) {
      alert('No tasks to export!');
      return;
    }

    const headers = ['Task Title', 'Description', 'Priority', 'Category', 'Due Date', 'Status', 'Created At'];
    const rows = tasks.map(t => [
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.priority,
      t.category,
      new Date(t.dueDate).toLocaleDateString(),
      t.status,
      new Date(t.createdAt).toLocaleDateString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${studentName.replace(/\s+/g, '_')}_Task_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Export / Print as PDF
  const triggerPDFPrint = () => {
    window.print();
  };

  // 3. Download text report
  const downloadTextReport = () => {
    if (tasks.length === 0) {
      alert('No tasks to generate report!');
      return;
    }

    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.filter(t => t.status === 'Pending').length;
    const rate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

    let report = `==================================================\n`;
    report += `         STUDENT TASK MANAGEMENT SYSTEM REPORT      \n`;
    report += `==================================================\n\n`;
    report += `Student Name: ${studentName}\n`;
    report += `Report Date: ${new Date().toLocaleDateString()}\n`;
    report += `Total Tasks: ${tasks.length}\n`;
    report += `Completed Tasks: ${completed}\n`;
    report += `Pending Tasks: ${pending}\n`;
    report += `Completion Rate: ${rate}%\n\n`;
    report += `--------------------------------------------------\n`;
    report += `TASK DETAILS:\n`;
    report += `--------------------------------------------------\n\n`;

    tasks.forEach((t, i) => {
      report += `${i + 1}. [${t.status.toUpperCase()}] ${t.title}\n`;
      report += `   Category: ${t.category} | Priority: ${t.priority}\n`;
      report += `   Due Date: ${new Date(t.dueDate).toLocaleDateString()}\n`;
      if (t.description) {
        report += `   Description: ${t.description}\n`;
      }
      report += `\n`;
    });

    report += `==================================================\n`;
    report += `Report generated automatically by Student Task Management System\n`;

    const element = document.createElement('a');
    const file = new Blob([report], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${studentName.replace(/\s+/g, '_')}_Task_Report.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex flex-wrap gap-2 print:hidden" id="export-controls-container">
      <button
        onClick={exportToCSV}
        className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors shadow-sm"
        id="btn-export-csv"
      >
        <FileSpreadsheet className="w-4 h-4" />
        Export CSV
      </button>

      <button
        onClick={downloadTextReport}
        className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition-colors shadow-sm"
        id="btn-export-txt"
      >
        <FileText className="w-4 h-4" />
        Task Report
      </button>

      <button
        onClick={triggerPDFPrint}
        className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400 border border-violet-100 dark:border-violet-900/50 hover:bg-violet-100 dark:hover:bg-violet-950/60 transition-colors shadow-sm"
        id="btn-export-pdf"
      >
        <Printer className="w-4 h-4" />
        Export PDF
      </button>
    </div>
  );
}
