const invoiceService = {
  /**
   * Generate invoice number from order ID
   * @param {number} orderId - The order ID
   * @returns {string} - Formatted invoice number
   */
  generateInvoiceNumber(orderId) {
    return `INV-${String(orderId).padStart(6, '0')}`;
  },

  /**
   * Format order as invoice data
   * @param {object} order - The order object
   * @returns {object} - Formatted invoice data
   */
  formatOrderAsInvoice(order) {
    if (!order) return null;

    const subtotal = (order.items || []).reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const discountAmount = (subtotal * (order.discount || 0)) / 100;
    const taxAmount = ((subtotal - discountAmount) * (order.tax_rate || 0)) / 100;
    const total = subtotal - discountAmount + taxAmount;

    return {
      invoiceNumber: this.generateInvoiceNumber(order.id),
      order: {
        id: order.id,
        customer: order.customer,
        items: order.items || [],
        status: order.status,
        payment_status: order.payment_status,
        notes: order.notes || '',
        warehouse: order.warehouse,
      },
      totals: {
        subtotal: subtotal,
        discount: order.discount || 0,
        discountAmount: discountAmount,
        tax_rate: order.tax_rate || 0,
        taxAmount: taxAmount,
        total: total,
      },
      dates: {
        invoiceDate: new Date(order.order_date),
        dueDate: order.due_date ? new Date(order.due_date) : null,
      },
    };
  },

  async exportElementAsPdf({ element, filename, margin = 10 }) {
    if (!element) {
      throw new Error('Export element not found');
    }

    try {
      const html2pdf = (await import('html2pdf.js')).default;

      await html2pdf()
        .set({
          margin,
          filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' },
        })
        .from(element)
        .save();

      return true;
    } catch (error) {
      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;

      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(filename);
      return true;
    }
  },

  openPrintWindow({ title, html, styles = '' }) {
    const printWindow = window.open('', '', 'width=1100,height=800');

    if (!printWindow) {
      throw new Error('Print window could not be opened');
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
        <style>
          body {
            margin: 0;
            padding: 24px;
            background: #f8fafc;
            color: #0f172a;
            font-family: Arial, sans-serif;
          }
          .print-shell {
            max-width: 1120px;
            margin: 0 auto;
          }
          @media print {
            body {
              padding: 0;
              background: #ffffff;
            }
            .print-shell {
              max-width: none;
            }
          }
          ${styles}
        </style>
      </head>
      <body>
        <div class="print-shell">${html}</div>
      </body>
      </html>
    `);

    printWindow.document.close();
    return printWindow;
  },

  printHtml({ title, html, styles = '' }) {
    const printWindow = this.openPrintWindow({ title, html, styles });

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    };

    return printWindow;
  },

  printElement({ element, title, styles = '' }) {
    if (!element) {
      throw new Error('Print element not found');
    }

    return this.printHtml({
      title,
      html: element.outerHTML,
      styles,
    });
  },

  /**
   * Convert order to PDF using html2pdf library
   * Requires html2pdf to be installed: npm install html2pdf.js
   * @param {object} order - The order object
   * @param {HTMLElement} element - The HTML element to convert (usually InvoiceTemplate)
   * @returns {Promise} - Resolves when PDF is generated
   */
  async generatePDF(order, element) {
    try {
      const invoiceNumber = this.generateInvoiceNumber(order.id);

      return this.exportElementAsPdf({
        element,
        filename: `${invoiceNumber}.pdf`,
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  },

  /**
   * Print invoice using browser print functionality
   * @param {HTMLElement} element - The invoice element to print
   */
  printInvoice(element) {
    if (!element) return;

    return this.printElement({
      element,
      title: 'Invoice Print',
      styles: `
        body { background: #ffffff; }
        .no-print { display: none !important; }
        .invoice-wrapper {
          max-width: none !important;
          margin: 0 !important;
        }
        .invoice-container {
          box-shadow: none !important;
          border-radius: 0 !important;
        }
      `,
    });
  },

  /**
   * Export invoice as HTML string
   * @param {object} order - The order object
   * @returns {string} - HTML string
   */
  exportAsHTML(order) {
    if (!order) return '';

    const invoice = this.formatOrderAsInvoice(order);
    const invoiceDate = invoice.dates.invoiceDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const itemsHTML = (order.items || []).map((item) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${item.product_name || item.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${item.price?.toFixed(2) || '0.00'}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${(item.quantity * item.price).toFixed(2)}</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${invoice.invoiceNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .invoice-container { max-width: 800px; margin: 0 auto; }
          .invoice-header { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 30px; border-bottom: 2px solid #4f46e5; padding-bottom: 20px; }
          .invoice-number { text-align: right; }
          .bill-to, .ship-from { font-size: 12px; line-height: 1.6; }
          .bill-to h3, .ship-from h3 { font-size: 12px; font-weight: bold; margin-top: 0; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background-color: #f9fafb; text-align: left; padding: 10px; border-bottom: 2px solid #d1d5db; font-weight: bold; }
          td { padding: 8px; }
          .totals { float: right; width: 40%; margin-top: 20px; }
          .total-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
          .total-amount { display: flex; justify-content: space-between; padding: 10px 0; font-weight: bold; border-top: 2px solid #d1d5db; }
          .status-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
          .status-paid { background-color: #dcfce7; color: #166534; }
          .status-pending { background-color: #fef3c7; color: #854d0e; }
          .status-unpaid { background-color: #fee2e2; color: #991b1b; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <div class="invoice-header">
            <div>
              <h1 style="margin: 0; color: #4f46e5;">IMS</h1>
              <p style="margin: 5px 0 0 0; font-size: 12px;">Inventory Management System</p>
            </div>
            <div style="text-align: center;">
              <h2 style="margin: 0;">INVOICE</h2>
            </div>
            <div class="invoice-number">
              <p style="margin: 0; font-weight: bold;">Invoice #: ${invoice.invoiceNumber}</p>
              <p style="margin: 5px 0 0 0; font-size: 12px;">Date: ${invoiceDate}</p>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
            <div class="bill-to">
              <h3>BILL TO:</h3>
              <p style="margin: 0; font-weight: bold;">${order.customer?.name || 'Walk-in Customer'}</p>
              ${order.customer?.email ? `<p style="margin: 5px 0 0 0;">${order.customer.email}</p>` : ''}
              ${order.customer?.phone ? `<p style="margin: 5px 0 0 0;">${order.customer.phone}</p>` : ''}
              ${order.customer?.address ? `<p style="margin: 5px 0 0 0;">${order.customer.address}</p>` : ''}
            </div>
            <div class="ship-from">
              <h3>SHIP FROM:</h3>
              <p style="margin: 0; font-weight: bold;">Inventory Management System</p>
              <p style="margin: 5px 0 0 0;">Warehouse</p>
              ${order.warehouse ? `<p style="margin: 5px 0 0 0;">${order.warehouse.name}</p>` : ''}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align: right;">Qty</th>
                <th style="text-align: right;">Unit Price</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>$${invoice.totals.subtotal.toFixed(2)}</span>
            </div>
            ${invoice.totals.discount > 0 ? `
            <div class="total-row">
              <span>Discount (${invoice.totals.discount}%):</span>
              <span style="color: #dc2626;">-$${invoice.totals.discountAmount.toFixed(2)}</span>
            </div>
            ` : ''}
            ${invoice.totals.tax_rate > 0 ? `
            <div class="total-row">
              <span>Tax (${invoice.totals.tax_rate}%):</span>
              <span>$${invoice.totals.taxAmount.toFixed(2)}</span>
            </div>
            ` : ''}
            <div class="total-amount">
              <span>Total:</span>
              <span style="color: #4f46e5;">$${invoice.totals.total.toFixed(2)}</span>
            </div>
          </div>

          <div style="clear: both; margin-top: 20px;">
            <p style="margin: 10px 0;">
              <strong>Payment Status:</strong> 
              <span class="status-badge status-${order.payment_status || 'unpaid'}">${(order.payment_status || 'unpaid').charAt(0).toUpperCase() + (order.payment_status || 'unpaid').slice(1)}</span>
            </p>
            <p style="margin: 10px 0;">
              <strong>Order Status:</strong> 
              <span class="status-badge status-${order.status}">${order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Pending'}</span>
            </p>
          </div>

          ${order.notes ? `
          <div style="background-color: #eff6ff; padding: 10px; border-radius: 4px; margin-top: 20px;">
            <p style="margin: 0; font-weight: bold; font-size: 12px;">Notes:</p>
            <p style="margin: 5px 0 0 0; font-size: 12px;">${order.notes}</p>
          </div>
          ` : ''}

          <div class="footer">
            <p>Thank you for your business!</p>
            <p>This is a system-generated invoice. No signature is required.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  },

  /**
   * Download invoice as PDF (alternative implementation using jsPDF)
   * Requires jsPDF: npm install jspdf
   * @param {object} order - The order object
   * @param {HTMLElement} element - The invoice element
   */
  async downloadPDFWithJsPDF(order, element) {
    try {
      const { jsPDF } = await import('jspdf');
      const html2canvas = await import('html2canvas').then(m => m.default);

      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const invoiceNumber = this.generateInvoiceNumber(order.id);
      pdf.save(`${invoiceNumber}.pdf`);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw error;
    }
  },
};

export default invoiceService;
