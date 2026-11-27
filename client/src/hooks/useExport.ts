import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import type { Sale } from '../types';

export function useExport() {
  const exportPdf = async (elementId: string, filename = 'dashboard') => {
    const el = document.getElementById(elementId);
    if (!el) return;
    const canvas = await html2canvas(el, { backgroundColor: '#0d1b2a', scale: 1.5 });
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save(`${filename}.pdf`);
  };

  const exportExcel = (sales: Sale[], filename = 'sales') => {
    const rows = sales.map((s) => ({
      Дата: new Date(s.saleDate).toLocaleDateString('ru'),
      Продукт: s.product?.name ?? '',
      Категория: s.product?.category ?? '',
      Регион: s.region,
      Количество: s.quantity,
      Сумма: Number(s.amount).toFixed(2),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Продажи');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  return { exportPdf, exportExcel };
}
