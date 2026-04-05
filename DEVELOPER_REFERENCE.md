# IMS Order Page Enhancements - Developer Reference

## Quick Code Reference Guide

### Using InvoiceTemplate Component

#### Basic Usage
```jsx
import InvoiceTemplate from './components/orders/InvoiceTemplate';
import { useState } from 'react';

function MyComponent() {
  const [order, setOrder] = useState(orderData);
  const [showInvoice, setShowInvoice] = useState(false);

  return (
    <>
      <button onClick={() => setShowInvoice(!showInvoice)}>
        View Invoice
      </button>
      
      {showInvoice && (
        <InvoiceTemplate 
          order={order} 
          onClose={() => setShowInvoice(false)}
        />
      )}
    </>
  );
}
```

#### With Modal
```jsx
{showInvoice && selectedOrder && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
      <InvoiceTemplate 
        order={selectedOrder} 
        onClose={() => setShowInvoice(false)} 
      />
    </div>
  </div>
)}
```

### Using invoiceService

#### Generate Invoice Number
```jsx
import invoiceService from '../../services/invoiceService';

const invoiceNo = invoiceService.generateInvoiceNumber(123);
// Returns: "INV-000123"
```

#### Format Order as Invoice
```jsx
const invoice = invoiceService.formatOrderAsInvoice(order);
console.log(invoice);
// Returns:
// {
//   invoiceNumber: "INV-000001",
//   order: {...},
//   totals: {
//     subtotal: 1000,
//     discountAmount: 100,
//     taxAmount: 150,
//     total: 1050
//   },
//   dates: {
//     invoiceDate: Date,
//     dueDate: Date|null
//   }
// }
```

#### Export as HTML String
```jsx
const htmlContent = invoiceService.exportAsHTML(order);
// Now you can send this via email, save to file, etc.
```

#### Print Invoice
```jsx
const element = document.getElementById('invoice-content');
invoiceService.printInvoice(element);
```

#### Generate PDF
```jsx
// Method 1: Using html2pdf.js (Recommended)
try {
  const element = document.getElementById('invoice-content');
  await invoiceService.generatePDF(order, element);
} catch (error) {
  console.error('PDF generation failed:', error);
}

// Method 2: Using jsPDF (Alternative)
try {
  const element = document.getElementById('invoice-content');
  await invoiceService.downloadPDFWithJsPDF(order, element);
} catch (error) {
  console.error('PDF generation failed:', error);
}
```

---

## OrderList Component - Advanced Usage

### Accessing Filters from Parent
```jsx
import OrderList from './components/orders/OrderList';
import { useSelector } from 'react-redux';

function OrdersPage() {
  const { orders, loading } = useSelector(state => state.orders);

  return (
    <div>
      <OrderList />
      <p>Total orders: {orders.length}</p>
    </div>
  );
}
```

### Applying Default Filters
```jsx
// In OrderList hook section, add default values:
const [searchTerm, setSearchTerm] = useState('pending-orders');
const [statusFilter, setStatusFilter] = useState('pending');
const [paymentStatusFilter, setPaymentStatusFilter] = useState('unpaid');

// This would filter for pending, unpaid orders
```

### Custom Sorting Function
```jsx
// To add custom sorting, extend the sortedOrders() function:
const customSort = () => {
  const sorted = [...orders];
  switch(sortBy) {
    case 'custom':
      return sorted.sort((a, b) => {
        // Your custom sort logic here
        return 0;
      });
    default:
      return sortedOrders();
  }
};
```

---

## OrderDetails Component - Integration

### Full Page Example
```jsx
import OrderDetails from './components/orders/OrderDetails';
import { useParams } from 'react-router-dom';

function OrderPage() {
  const { id } = useParams();
  
  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <OrderDetails />
    </div>
  );
}
```

### Accessing Current Order
```jsx
import { useSelector } from 'react-redux';

function MyComponent() {
  const { currentOrder } = useSelector(state => state.orders);
  
  if (!currentOrder) return <div>No order selected</div>;
  
  return (
    <div>
      <h1>Order #{currentOrder.id}</h1>
      <p>Total Items: {currentOrder.items?.length || 0}</p>
    </div>
  );
}
```

---

## Redux Integration

### Expected State Structure
```javascript
orders: {
  orders: [
    {
      id: 1,
      customer: { name: 'John', email: '...', phone: '...', address: '...' },
      items: [{ product_name: '...', quantity: 5, price: 100 }],
      order_date: '2024-03-15',
      status: 'pending',
      payment_status: 'unpaid',
      discount: 10,
      tax_rate: 15,
      notes: '...',
      warehouse: { name: '...' }
    }
  ],
  currentOrder: null,
  loading: false,
  error: null,
  pagination: { current_page: 1, last_page: 1, total: 45 }
}
```

### Dispatching Actions
```jsx
import { useDispatch } from 'react-redux';
import { fetchOrders, fetchOrder, updateOrder } from '../../store/slices/orderSlice';

function MyComponent() {
  const dispatch = useDispatch();

  const handleFetchOrders = () => {
    dispatch(fetchOrders({
      page: 1,
      search: 'john',
      status: 'pending',
      payment_status: 'unpaid',
      from_date: '2024-01-01',
      to_date: '2024-12-31',
      sort_by: 'date-desc'
    }));
  };

  const handleFetchSingleOrder = (id) => {
    dispatch(fetchOrder(id));
  };

  const handleUpdateOrder = (id) => {
    dispatch(updateOrder({
      id,
      status: 'completed'
    }));
  };

  return (
    <div>
      <button onClick={handleFetchOrders}>Fetch Orders</button>
    </div>
  );
}
```

---

## Styling Customization

### Change Company Branding
Edit `InvoiceTemplate.jsx` around line 77:
```jsx
<h1 className="text-3xl font-bold text-indigo-600">YOUR COMPANY NAME</h1>
<p className="text-sm text-gray-600 mt-1">Your company subtitle</p>
```

### Change Primary Color
Replace all instances of `indigo-600` with your color:
- Find: `indigo-600`
- Replace: `blue-600`, `purple-600`, `cyan-600`, etc.

Example colors:
- Blue: `blue-600`, `blue-100`
- Green: `green-600`, `green-100`
- Purple: `purple-600`, `purple-100`
- Red: `red-600`, `red-100`

### Change Invoice Layout
Modify grid in `InvoiceTemplate.jsx`:
```jsx
{/* Original */}
<div className="grid grid-cols-3 gap-4">

{/* Full width company name */}
<div className="col-span-3">
  {/* company info */}
</div>

{/* rest of content */}
```

---

## Responsive Design Customization

### Mobile-First Breakpoints
```jsx
// Tailwind breakpoints already configured:
// sm: 640px
// md: 768px
// lg: 1024px
// xl: 1280px

// Use in components:
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
```

### Adjusting for Smaller Screens
```jsx
// For tight mobile space:
<div className="text-xs md:text-sm lg:text-base">
  Content scales with screen size
</div>
```

---

## Error Handling Examples

### PDF Export with Error Handling
```jsx
const handleDownloadPDF = async () => {
  try {
    const element = document.getElementById('invoice-content');
    if (!element) {
      throw new Error('Invoice element not found');
    }
    
    await invoiceService.downloadPDFWithJsPDF(order, element);
    
    dispatch(showNotification({
      type: 'success',
      message: 'PDF downloaded successfully'
    }));
  } catch (error) {
    console.error('PDF Error:', error);
    
    dispatch(showNotification({
      type: 'error',
      message: error.message || 'Failed to generate PDF'
    }));
  }
};
```

### Filter Validation
```jsx
const handleApplyFilters = () => {
  // Validate dates
  if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
    dispatch(showNotification({
      type: 'error',
      message: 'From date must be before To date'
    }));
    return;
  }

  // Apply filters
  dispatch(fetchOrders({
    page: 1,
    from_date: fromDate,
    to_date: toDate,
    // ... other filters
  }));
};
```

---

## Performance Optimization Tips

### Lazy Load Invoice Service
```jsx
// Instead of importing at top
// import invoiceService from '...';

// Lazy load only when needed
const loadInvoiceService = async () => {
  const service = await import('../../services/invoiceService');
  return service.default;
};
```

### Debounce Search Input
```jsx
import { useCallback } from 'react';

const [searchTerm, setSearchTerm] = useState('');
const [debouncedSearch, setDebouncedSearch] = useState('');

const handleSearch = useCallback((term) => {
  setSearchTerm(term);
  
  // Debounce the API call
  const timer = setTimeout(() => {
    setDebouncedSearch(term);
    dispatch(fetchOrders({ search: term }));
  }, 500);

  return () => clearTimeout(timer);
}, [dispatch]);
```

### Memoize Components
```jsx
import { memo } from 'react';

const InvoiceRow = memo(({ order, onPrint, onDelete }) => {
  return (
    <tr>
      {/* Row content */}
    </tr>
  );
});

export default InvoiceRow;
```

---

## Testing Snippets

### Test Invoice Number Generation
```javascript
import invoiceService from './invoiceService';

describe('invoiceService', () => {
  test('generateInvoiceNumber formats correctly', () => {
    expect(invoiceService.generateInvoiceNumber(1)).toBe('INV-000001');
    expect(invoiceService.generateInvoiceNumber(123)).toBe('INV-000123');
    expect(invoiceService.generateInvoiceNumber(999999)).toBe('INV-999999');
  });

  test('formatOrderAsInvoice calculates totals', () => {
    const order = {
      id: 1,
      items: [
        { quantity: 2, price: 100 },
        { quantity: 1, price: 50 }
      ],
      discount: 10,
      tax_rate: 15
    };
    
    const invoice = invoiceService.formatOrderAsInvoice(order);
    expect(invoice.totals.subtotal).toBe(250);
    expect(invoice.totals.discountAmount).toBe(25);
    expect(invoice.totals.taxAmount).toBeCloseTo(33.75);
  });
});
```

### Test Component Rendering
```javascript
import { render, screen } from '@testing-library/react';
import InvoiceTemplate from './InvoiceTemplate';

describe('InvoiceTemplate', () => {
  const mockOrder = {
    id: 1,
    customer: { name: 'John Doe' },
    items: [],
    order_date: '2024-03-15',
    status: 'pending',
    payment_status: 'unpaid'
  };

  test('renders invoice number', () => {
    render(<InvoiceTemplate order={mockOrder} onClose={() => {}} />);
    expect(screen.getByText('INV-000001')).toBeInTheDocument();
  });

  test('renders customer name', () => {
    render(<InvoiceTemplate order={mockOrder} onClose={() => {}} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });
});
```

---

## Common Modifications

### Add Invoice Footer Text
Edit `InvoiceTemplate.jsx` around line 170:
```jsx
<div className="border-t-2 border-gray-300 pt-6 mt-6 text-center text-xs text-gray-600">
  <p>Thank you for your business!</p>
  <p className="mt-2">Your custom footer text here</p>
  <p className="text-gray-400">Contact: support@yourcompany.com</p>
</div>
```

### Add Company Logo
```jsx
<div>
  <img src="/logo.png" alt="Company Logo" className="h-12 w-auto" />
  <h1 className="text-3xl font-bold text-indigo-600">Your Company</h1>
</div>
```

### Add Payment Terms
Edit `InvoiceTemplate.jsx` to add:
```jsx
<div className="grid grid-cols-2 gap-8 mb-8">
  <div>
    {/* existing content */}
  </div>
  <div className="text-right">
    <p className="text-sm"><strong>Payment Terms:</strong> Net 30</p>
    <p className="text-sm"><strong>Due Date:</strong> {dueDate}</p>
  </div>
</div>
```

---

## Debugging Checklist

- [ ] Check Redux DevTools for state updates
- [ ] Verify order object has all required fields
- [ ] Check console for JavaScript errors
- [ ] Test with sample data if real data missing
- [ ] Verify API endpoints returning correct data
- [ ] Check network tab for API calls
- [ ] Test print with different zoom levels
- [ ] Test PDF with different file sizes
- [ ] Test on multiple browsers
- [ ] Check responsive on mobile devices

---

## Resources & Links

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [html2pdf.js](https://github.com/parallax/html2pdf.js)
- [jsPDF](https://github.com/parallax/jsPDF)

---

Last Updated: 2024
