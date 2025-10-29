import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5001/api';

function App() {
  const [books, setBooks] = useState([
    { _id: '1', title: 'Data Structures and Algorithms', author: 'Mark Allen', isbn: '9780262033848', genre: 'Computer Science', department: 'Computer Engineering', copies: 5, available: 3 },
    { _id: '2', title: 'Thermodynamics: An Engineering Approach', author: 'Yunus Cengel', isbn: '9780073398174', genre: 'Mechanical Engineering', department: 'Mechanical Engineering', copies: 3, available: 1 },
    { _id: '3', title: 'Digital Electronics', author: 'R.P. Jain', isbn: '9780070148791', genre: 'Electronics', department: 'Electronics Engineering', copies: 4, available: 4 }
  ]);

  const [students, setStudents] = useState([
    { _id: '1', name: 'Rahul Sharma', studentId: 'RAIT2024001', department: 'Computer Engineering', year: 'Third Year', phone: '9876543210' },
    { _id: '2', name: 'Priya Patel', studentId: 'RAIT2024002', department: 'IT Engineering', year: 'Second Year', phone: '9876543211' },
    { _id: '3', name: 'Amit Kumar', studentId: 'RAIT2024003', department: 'Mechanical Engineering', year: 'Final Year', phone: '9876543212' }
  ]);

  // SAMPLE TRANSACTIONS WITH FINES FOR DEMO
  const [transactions, setTransactions] = useState([
    { 
      _id: '1', 
      book: { _id: '1', title: 'Data Structures and Algorithms', author: 'Mark Allen' },
      student: { _id: '1', name: 'Rahul Sharma', studentId: 'RAIT2024001' },
      borrowDate: '2024-10-20',
      dueDate: '2024-11-03',
      returnDate: null,
      status: 'borrowed',
      fineAmount: 0,
      finePaid: false
    },
    { 
      _id: '2', 
      book: { _id: '2', title: 'Thermodynamics: An Engineering Approach', author: 'Yunus Cengel' },
      student: { _id: '3', name: 'Amit Kumar', studentId: 'RAIT2024003' },
      borrowDate: '2024-10-15',
      dueDate: '2024-10-25', // PAST DUE DATE - WILL SHOW FINE!
      returnDate: null,
      status: 'overdue',
      fineAmount: 45, // FINE AMOUNT FOR DEMO
      finePaid: false
    },
    { 
      _id: '3', 
      book: { _id: '3', title: 'Digital Electronics', author: 'R.P. Jain' },
      student: { _id: '2', name: 'Priya Patel', studentId: 'RAIT2024002' },
      borrowDate: '2024-10-10',
      dueDate: '2024-10-20', // PAST DUE DATE - WILL SHOW FINE!
      returnDate: null,
      status: 'overdue',
      fineAmount: 75, // FINE AMOUNT FOR DEMO
      finePaid: false
    }
  ]);

  const [newBook, setNewBook] = useState({ 
    title: '', author: '', isbn: '', genre: '', department: '', copies: 1 
  });
  const [newStudent, setNewStudent] = useState({
    name: '', studentId: '', department: '', year: '', phone: ''
  });
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [currentView, setCurrentView] = useState('books');

  // DEMO PAYMENT FUNCTION
  const initiateUPIPayment = (transaction) => {
    const payment = {
      _id: 'pay_' + Date.now(),
      studentId: transaction.student.studentId,
      studentName: transaction.student.name,
      amount: transaction.fineAmount,
      upiId: 'raitlibrary@axisbank',
      status: 'pending'
    };
    setSelectedPayment(payment);
    setShowPaymentModal(true);
  };

  // DEMO VERIFY PAYMENT
  const verifyPayment = () => {
    if (!utrNumber.trim()) {
      setMessage('❌ Please enter UTR number');
      return;
    }

    // Update transaction - mark fine as paid
    setTransactions(prev => prev.map(t => 
      t._id === selectedPayment.transactionId 
        ? { ...t, finePaid: true, status: 'returned' }
        : t
    ));

    setMessage('✅ Payment verified successfully!');
    setShowPaymentModal(false);
    setShowVerifyModal(false);
    setUtrNumber('');
    setTimeout(() => setMessage(''), 4000);
  };

  // DEMO ADD BOOK
  const addBook = (e) => {
    e.preventDefault();
    const newBookObj = {
      ...newBook,
      _id: Date.now().toString(),
      available: newBook.copies
    };
    setBooks([...books, newBookObj]);
    setMessage('🎉 Book added to RAIT Library!');
    setNewBook({ title: '', author: '', isbn: '', genre: '', department: '', copies: 1 });
    setTimeout(() => setMessage(''), 4000);
  };

  // DEMO ADD STUDENT
  const addStudent = (e) => {
    e.preventDefault();
    const newStudentObj = {
      ...newStudent,
      _id: Date.now().toString(),
      joinDate: new Date().toISOString().split('T')[0]
    };
    setStudents([...students, newStudentObj]);
    setMessage('🎓 Student registered successfully!');
    setNewStudent({ name: '', studentId: '', department: '', year: '', phone: '' });
    setTimeout(() => setMessage(''), 4000);
  };

  // DEMO BORROW BOOK
  const borrowBook = (bookId, studentId, days = 14) => {
    const book = books.find(b => b._id === bookId);
    const student = students.find(s => s.studentId === studentId);
    
    if (!book || !student) {
      setMessage('❌ Book or student not found');
      return;
    }

    if (book.available === 0) {
      setMessage('❌ Book not available');
      return;
    }

    // Update book availability
    setBooks(prev => prev.map(b => 
      b._id === bookId ? { ...b, available: b.available - 1 } : b
    ));

    // Add transaction
    const newTransaction = {
      _id: 'trans_' + Date.now(),
      book: { _id: book._id, title: book.title, author: book.author },
      student: { _id: student._id, name: student.name, studentId: student.studentId, department: student.department },
      borrowDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      returnDate: null,
      status: 'borrowed',
      fineAmount: 0,
      finePaid: false
    };

    setTransactions([...transactions, newTransaction]);
    setMessage(`📚 "${book.title}" issued to ${student.name}`);
    setTimeout(() => setMessage(''), 5000);
  };

  // Statistics
  const stats = {
    totalBooks: books.reduce((sum, book) => sum + book.copies, 0),
    availableBooks: books.reduce((sum, book) => sum + book.available, 0),
    totalStudents: students.length,
    activeBorrows: transactions.filter(t => !t.returnDate).length,
    overdueBooks: transactions.filter(t => t.status === 'overdue').length,
    totalFines: transactions.reduce((sum, t) => sum + (t.finePaid ? 0 : t.fineAmount), 0),
    pendingFines: transactions.filter(t => t.fineAmount > 0 && !t.finePaid).length
  };

  const departments = ['Computer Engineering', 'IT Engineering', 'Mechanical Engineering', 'Electronics Engineering', 'Civil Engineering'];
  
  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeTransactions = transactions.filter(t => !t.returnDate);
  const returnedTransactions = transactions.filter(t => t.returnDate);

  return (
    <div className={`App ${darkMode ? 'dark-mode' : 'light-mode'}`}>
      <div className="animated-bg"></div>
      
      {/* Header */}
      <header className="main-header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">🏛️</div>
            <div className="logo-text">
              <h1>RAIT LIBRARY</h1>
              <span className="college-badge">Ramrao Adik Institute of Technology</span>
            </div>
          </div>
          
          <div className="header-controls">
            <input
              type="text"
              placeholder="🔍 Search books, students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            
            <div className="header-buttons">
              <button onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="main-nav">
        {['dashboard', 'books', 'students', 'transactions', 'reports'].map(tab => (
          <button
            key={tab}
            className={`nav-item ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'dashboard' && '📊 Dashboard'}
            {tab === 'books' && `📚 Books (${books.length})`}
            {tab === 'students' && `🎓 Students (${students.length})`}
            {tab === 'transactions' && `🔄 Transactions (${activeTransactions.length})`}
            {tab === 'reports' && '📈 Reports'}
          </button>
        ))}
      </nav>

      {/* Message Alert */}
      {message && (
        <div className="message-alert">
          <span>{message}</span>
        </div>
      )}

      <main className="main-content">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="dashboard">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📚</div>
                <div className="stat-content">
                  <div className="stat-number">{stats.totalBooks}</div>
                  <div className="stat-label">Total Books</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">🎓</div>
                <div className="stat-content">
                  <div className="stat-number">{stats.totalStudents}</div>
                  <div className="stat-label">Students</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <div className="stat-number">₹{stats.totalFines}</div>
                  <div className="stat-label">Pending Fines</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">⚠️</div>
                <div className="stat-content">
                  <div className="stat-number">{stats.overdueBooks}</div>
                  <div className="stat-label">Overdue</div>
                </div>
              </div>
            </div>

            <div className="demo-instructions">
              <h3>🎯 Demonstration Guide</h3>
              <ol>
                <li>📚 <strong>Books Tab:</strong> Add new books to library</li>
                <li>🎓 <strong>Students Tab:</strong> Register new students</li>
                <li>🔄 <strong>Transactions Tab:</strong> View fines & test QR payments</li>
                <li>💰 <strong>Fines View:</strong> Click "Pay via UPI" to see QR code</li>
              </ol>
            </div>
          </div>
        )}

        {/* Books Management */}
        {activeTab === 'books' && (
          <div className="books-management">
            <div className="section-header">
              <h2>Library Books Collection</h2>
              <button onClick={() => setCurrentView('add-book')}>
                ➕ Add New Book
              </button>
            </div>

            {currentView === 'books' && (
              <div className="books-grid">
                {filteredBooks.map(book => (
                  <div key={book._id} className="book-card">
                    <div className="book-content">
                      <h3>{book.title}</h3>
                      <p>by {book.author}</p>
                      <div className="book-meta">
                        <span>{book.department}</span>
                        <span>{book.genre}</span>
                      </div>
                      <div className="book-availability">
                        {book.available}/{book.copies} Available
                      </div>
                      <button 
                        onClick={() => {
                          const studentId = prompt("Enter Student ID (e.g., RAIT2024001):");
                          if (studentId) borrowBook(book._id, studentId);
                        }}
                        disabled={book.available === 0}
                      >
                        📖 Issue Book
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentView === 'add-book' && (
              <div className="form-container">
                <div className="form-card">
                  <h3>Add New Book</h3>
                  <form onSubmit={addBook}>
                    <div className="form-group">
                      <label>Book Title *</label>
                      <input
                        type="text"
                        value={newBook.title}
                        onChange={(e) => setNewBook({...newBook, title: e.target.value})}
                        placeholder="Enter book title"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Author *</label>
                      <input
                        type="text"
                        value={newBook.author}
                        onChange={(e) => setNewBook({...newBook, author: e.target.value})}
                        placeholder="Enter author name"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Department *</label>
                      <select
                        value={newBook.department}
                        onChange={(e) => setNewBook({...newBook, department: e.target.value})}
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Genre *</label>
                      <input
                        type="text"
                        value={newBook.genre}
                        onChange={(e) => setNewBook({...newBook, genre: e.target.value})}
                        placeholder="e.g., Computer Science"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Copies *</label>
                      <input
                        type="number"
                        value={newBook.copies}
                        onChange={(e) => setNewBook({...newBook, copies: parseInt(e.target.value)})}
                        min="1"
                        required
                      />
                    </div>
                    
                    <button type="submit">📚 Add to Library</button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Students Management */}
        {activeTab === 'students' && (
          <div className="students-management">
            <div className="section-header">
              <h2>Student Management</h2>
              <button onClick={() => setCurrentView('add-student')}>
                🎓 Register Student
              </button>
            </div>

            {currentView === 'students' && (
              <div className="students-grid">
                {students.map(student => (
                  <div key={student._id} className="student-card">
                    <div className="student-avatar">
                      {student.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="student-info">
                      <h3>{student.name}</h3>
                      <p>{student.studentId}</p>
                      <p>{student.department}</p>
                      <p>{student.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentView === 'add-student' && (
              <div className="form-container">
                <div className="form-card">
                  <h3>Register New Student</h3>
                  <form onSubmit={addStudent}>
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        value={newStudent.name}
                        onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                        placeholder="Enter student name"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Student ID *</label>
                      <input
                        type="text"
                        value={newStudent.studentId}
                        onChange={(e) => setNewStudent({...newStudent, studentId: e.target.value})}
                        placeholder="e.g., RAIT2024001"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Department *</label>
                      <select
                        value={newStudent.department}
                        onChange={(e) => setNewStudent({...newStudent, department: e.target.value})}
                        required
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Year *</label>
                      <select
                        value={newStudent.year}
                        onChange={(e) => setNewStudent({...newStudent, year: e.target.value})}
                        required
                      >
                        <option value="">Select Year</option>
                        <option value="First Year">First Year</option>
                        <option value="Second Year">Second Year</option>
                        <option value="Third Year">Third Year</option>
                        <option value="Final Year">Final Year</option>
                      </select>
                    </div>
                    
                    <button type="submit">🎓 Register Student</button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Transactions & QR Code Payments */}
        {activeTab === 'transactions' && (
          <div className="transactions-management">
            <div className="section-header">
              <h2>Library Transactions</h2>
              <div className="view-toggle">
                <button 
                  className={currentView === 'active' ? 'active' : ''}
                  onClick={() => setCurrentView('active')}
                >
                  🔄 Active
                </button>
                <button 
                  className={currentView === 'fines' ? 'active' : ''}
                  onClick={() => setCurrentView('fines')}
                >
                  💰 Fines ({transactions.filter(t => t.fineAmount > 0 && !t.finePaid).length})
                </button>
              </div>
            </div>

            <div className="transactions-list">
              {(currentView === 'active' ? activeTransactions :
                transactions.filter(t => t.fineAmount > 0 && !t.finePaid)).map(transaction => (
                <div key={transaction._id} className="transaction-card">
                  <div className="transaction-details">
                    <h4>{transaction.book.title}</h4>
                    <p><strong>Student:</strong> {transaction.student.name} ({transaction.student.studentId})</p>
                    <p><strong>Due Date:</strong> {transaction.dueDate}</p>
                    {transaction.fineAmount > 0 && (
                      <p><strong>Fine:</strong> ₹{transaction.fineAmount}</p>
                    )}
                  </div>
                  
                  <div className="transaction-actions">
                    {transaction.fineAmount > 0 && !transaction.finePaid && (
                      <button 
                        className="pay-button"
                        onClick={() => initiateUPIPayment(transaction)}
                      >
                        💳 Pay via UPI
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reports */}
        {activeTab === 'reports' && (
          <div className="reports">
            <div className="section-header">
              <h2>Library Analytics</h2>
            </div>

            <div className="reports-grid">
              <div className="report-card">
                <h3>📊 Financial Summary</h3>
                <div className="financial-stats">
                  <div className="finance-item">
                    <span>Total Pending Fines:</span>
                    <span>₹{stats.totalFines}</span>
                  </div>
                  <div className="finance-item">
                    <span>Overdue Books:</span>
                    <span>{stats.overdueBooks}</span>
                  </div>
                </div>
              </div>
              
              <div className="report-card">
                <h3>📚 Department Distribution</h3>
                <div className="department-stats">
                  {departments.map(dept => {
                    const count = books.filter(b => b.department === dept).length;
                    return count > 0 ? (
                      <div key={dept} className="dept-item">
                        <span>{dept}:</span>
                        <span>{count} books</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* QR Code Payment Modal */}
      {showPaymentModal && selectedPayment && (
        <div className="modal-overlay">
          <div className="modal-content payment-modal">
            <div className="modal-header">
              <h2>💰 Pay Library Fine</h2>
              <button onClick={() => setShowPaymentModal(false)}>✕</button>
            </div>
            
            <div className="payment-details">
              <h3>Payment for {selectedPayment.studentName}</h3>
              <p>Amount: ₹{selectedPayment.amount}</p>
            </div>

            {/* QR CODE SECTION */}
            <div className="qr-code-container">
              <div className="qr-code">
                <img 
                  src="/rait-qr.png" 
                  alt="RAIT Library UPI QR Code"
                  className="real-qr-code"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'block';
                  }}
                />
                <div className="qr-placeholder" style={{display: 'none'}}>
                  <div className="qr-text">
                    <div className="qr-upi-id">📱 UPI ID: {selectedPayment.upiId}</div>
                    <div className="qr-amount">Amount: ₹{selectedPayment.amount}</div>
                    <div className="qr-note">RAIT Library Fine Payment</div>
                  </div>
                </div>
              </div>
              <p className="qr-instruction">Scan QR code with any UPI app</p>
              
              <div className="upi-details">
                <div className="upi-info">
                  <strong>Manual Payment Instructions:</strong>
                  <ol>
                    <li>Open your UPI app (PhonePe, GPay, Paytm)</li>
                    <li>Enter UPI ID: <code>{selectedPayment.upiId}</code></li>
                    <li>Enter amount: <code>₹{selectedPayment.amount}</code></li>
                    <li>Add note: <code>RAIT Library Fine</code></li>
                    <li>Complete payment</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="payment-actions">
              <button 
                className="btn-primary"
                onClick={() => {
                  setShowPaymentModal(false);
                  setShowVerifyModal(true);
                }}
              >
                ✅ I've Paid
              </button>
              <button onClick={() => setShowPaymentModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verify Payment Modal */}
      {showVerifyModal && selectedPayment && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>✅ Verify Payment</h2>
              <button onClick={() => setShowVerifyModal(false)}>✕</button>
            </div>
            
            <div className="verify-content">
              <p>Enter UTR number from payment confirmation:</p>
              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="Enter UTR number"
                className="utr-input"
              />
            </div>

            <div className="modal-actions">
              <button 
                onClick={verifyPayment}
                disabled={!utrNumber.trim()}
              >
                ✅ Verify Payment
              </button>
              <button onClick={() => setShowVerifyModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;