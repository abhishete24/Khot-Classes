import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { KHOT_LOGO_BASE64, KHOT_STAMP_BASE64 } from './receiptAssets';

export const generateReceipt = (payment, studentProfile, user) => {
  const doc = new jsPDF();

  // 1. Subtle Background Watermark: "KHOT CLASSES" across center
  try {
    if (typeof doc.saveGraphicsState === 'function') {
      doc.saveGraphicsState();
      if (doc.GState) {
        doc.setGState(new doc.GState({ opacity: 0.08 }));
      }
      doc.setFontSize(50);
      doc.setTextColor(44, 83, 70); // Deep sage
      doc.setFont(undefined, 'bold');
      doc.text('KHOT CLASSES', 105, 150, { align: 'center', angle: 35 });
      doc.restoreGraphicsState();
    } else {
      doc.setFontSize(50);
      doc.setTextColor(242, 245, 242);
      doc.setFont(undefined, 'bold');
      doc.text('KHOT CLASSES', 105, 150, { align: 'center', angle: 35 });
    }
  } catch (err) {
    doc.setFontSize(50);
    doc.setTextColor(242, 245, 242);
    doc.setFont(undefined, 'bold');
    doc.text('KHOT CLASSES', 105, 150, { align: 'center', angle: 35 });
  }

  // 2. Left Top Corner: Official Khot Classes Logo (Clean & sharp)
  try {
    if (KHOT_LOGO_BASE64) {
      doc.addImage(KHOT_LOGO_BASE64, 'JPEG', 18, 12, 24, 24);
    }
  } catch (err) {
    console.error('Failed to render logo in receipt', err);
  }

  // 3. Header Text
  doc.setFontSize(22);
  doc.setTextColor(44, 83, 70); // #2C5346
  doc.setFont(undefined, 'bold');
  doc.text('Khot Classes', 114, 19, { align: 'center' });
  
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 108, 99);
  const stdText = studentProfile?.standard || '10th Standard';
  const isJunior = /5th|6th|7th/i.test(stdText);
  const subtitleText = isJunior
    ? 'Foundation Tuition Coaching (5th, 6th & 7th Standards)'
    : 'Specialized Coaching for 8th, 9th & 10th (Maths & Science)';
  doc.text(subtitleText, 114, 26, { align: 'center' });
  doc.setFontSize(10.5);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(44, 83, 70);
  doc.text('Official Tuition Fee Payment Receipt', 114, 32, { align: 'center' });
  
  // Header divider line
  doc.setDrawColor(210, 200, 185);
  doc.setLineWidth(0.5);
  doc.line(18, 40, 192, 40);

  // 4. Receipt Metadata (Clean 2-column info grid)
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(40, 50, 45);
  
  const paymentDate = new Date(payment.paymentDate || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  
  doc.text(`Receipt No: REC-${payment.id || '01'}-${Date.now().toString().slice(-4)}`, 18, 49);
  doc.text(`Date: ${paymentDate}`, 145, 49);
  
  doc.text(`Student Name: ${user?.name || studentProfile?.user?.name || 'Student'}`, 18, 57);
  doc.text(`Student ID: ${studentProfile?.studentId || 'KC-2026-001'}`, 145, 57);
  
  doc.text(`Course / Standard: ${studentProfile?.standard || '10th Standard'}`, 18, 65);
  const isCash = (payment.paymentMode || '').toLowerCase().includes('cash');
  const displayMode = isCash ? 'Cash (Office Desk)' : (payment.paymentMode || 'UPI QR (Gouri Khot)');
  doc.text(`Payment Mode: ${displayMode}`, 145, 65);

  // 5. Perfectly Proportioned Table
  // Page printable width: 174mm (from x=18 to x=192)
  // Col 0: Particulars (32mm)
  // Col 1: Subject Plan (58mm)
  // Col 2: UPI / Transaction Ref (56mm) -> fitted on 1 clean line!
  // Col 3: Amount (28mm) -> right aligned
  autoTable(doc, {
    startY: 73,
    margin: { left: 18, right: 18 },
    head: [['Particulars', 'Course & Subject Plan', 'UPI Transaction / UTR ID', 'Amount (INR)']],
    body: [
      [
        'Tuition Coaching Fee', 
        payment.monthFor || 'Tuition Fee Payment', 
        payment.transactionId || `UPI-${payment.id}`, 
        `Rs. ${Number(payment.amount).toLocaleString('en-IN')}`
      ],
    ],
    foot: [
      [
        '', 
        '', 
        'Total Amount Paid:', 
        `Rs. ${Number(payment.amount).toLocaleString('en-IN')}`
      ]
    ],
    theme: 'grid',
    headStyles: { 
      fillColor: [44, 83, 70], 
      textColor: [255, 255, 255], 
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: 3.5,
      halign: 'left'
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 40, 35],
      cellPadding: 3.5
    },
    footStyles: {
      fillColor: [245, 248, 246],
      textColor: [44, 83, 70],
      fontStyle: 'bold',
      fontSize: 9.5,
      cellPadding: 3.5
    },
    columnStyles: {
      0: { cellWidth: 32 },
      1: { cellWidth: 58 },
      2: { cellWidth: 56, font: 'courier', fontSize: 8 }, // monospace font ensures no character wrapping!
      3: { cellWidth: 28, halign: 'right', fontStyle: 'bold' }
    }
  });

  const finalY = doc.lastAutoTable.finalY || 102;

  // 6. Payment Status Box on the Left
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(44, 83, 70);
  doc.text(`Payment Status: SUCCESS (${isCash ? 'Cash Payment Received' : 'Verified via UPI'})`, 18, finalY + 12);
  if (isCash) {
    doc.text(`Received By: Mrs. Gouri Sachin Khot (Khot Classes Office)`, 18, finalY + 18);
  } else {
    doc.text(`UPI Payee: Gouri Khot (sachinkhot7646-2@okaxis)`, 18, finalY + 18);
  }

  // 7. Signature & Official Stamp of Mrs. Gouri Sachin Khot
  const stampY = finalY + 10;
  try {
    if (KHOT_STAMP_BASE64) {
      // 50mm width x 25.9mm height maintains 1.93 aspect ratio of the signature & stamp
      doc.addImage(KHOT_STAMP_BASE64, 'JPEG', 135, stampY, 50, 25.9);
    }
  } catch (err) {
    console.error('Failed to render stamp in receipt', err);
  }

  // Signature line, Name & Designation
  doc.setDrawColor(180);
  doc.setLineWidth(0.4);
  doc.line(135, stampY + 28, 185, stampY + 28);
  
  doc.setFont(undefined, 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 34, 30);
  doc.text('Mrs. Gouri Sachin Khot', 160, stampY + 34, { align: 'center' });
  
  doc.setFont(undefined, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(90, 108, 99);
  doc.text('Authorized Signatory, Khot Classes', 160, stampY + 39, { align: 'center' });

  // 8. Footer Note
  doc.setFontSize(8.5);
  doc.setTextColor(130);
  doc.text('This is an electronically generated official receipt by Khot Classes, Sangli.', 105, stampY + 54, { align: 'center' });

  // 9. Save PDF
  const nameStr = (user?.name || studentProfile?.user?.name || 'Student').replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`Khot_Classes_Receipt_${nameStr}_Rs${Number(payment.amount)}.pdf`);
};
