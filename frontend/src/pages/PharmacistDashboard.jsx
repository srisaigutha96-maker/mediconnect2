import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import ProfileDropdown from '../components/ProfileDropdown';
import './PharmacistDashboard.css';

const PharmacistDashboard = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [cart, setCart] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login/pharmacist');
            return;
        }
        fetchDashboardData();
    }, [isAuthenticated, navigate]);

    const fetchDashboardData = async () => {
        try {
            // In a real app, fetch from API
            // const presRes = await axios.get('/api/pharmacy/prescriptions');
            // const invRes = await axios.get('/api/pharmacy/medicines');
            // setPrescriptions(presRes.data);
            // setInventory(invRes.data);

            // Mock data for now
            setPrescriptions([
                { id: 1, patient: 'John Doe', uploadedAt: '2025-11-28 10:30 AM', status: 'pending', imageUrl: null },
                { id: 2, patient: 'Jane Smith', uploadedAt: '2025-11-28 09:15 AM', status: 'validated', imageUrl: null },
                { id: 3, patient: 'Robert Johnson', uploadedAt: '2025-11-27 04:20 PM', status: 'processed', imageUrl: null },
            ]);

            setInventory([
                { id: 1, name: 'Paracetamol 500mg', stock: 450, minStock: 100, price: 25, category: 'Pain Relief' },
                { id: 2, name: 'Amoxicillin 250mg', stock: 180, minStock: 100, price: 120, category: 'Antibiotic' },
                { id: 3, name: 'Metformin 500mg', stock: 45, minStock: 100, price: 85, category: 'Diabetes' },
                { id: 4, name: 'Aspirin 75mg', stock: 320, minStock: 100, price: 15, category: 'Heart Care' },
                { id: 5, name: 'Vitamin D3', stock: 25, minStock: 50, price: 180, category: 'Supplements' },
            ]);

            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setLoading(false);
        }
    };

    const addToCart = (medicine) => {
        const existing = cart.find(item => item.id === medicine.id);
        if (existing) {
            setCart(cart.map(item =>
                item.id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setCart([...cart, { ...medicine, quantity: 1 }]);
        }
    };

    const removeFromCart = (medicineId) => {
        setCart(cart.filter(item => item.id !== medicineId));
    };

    const updateQuantity = (medicineId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(medicineId);
        } else {
            setCart(cart.map(item =>
                item.id === medicineId ? { ...item, quantity } : item
            ));
        }
    };

    const getTotalAmount = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const handleValidatePrescription = async (id, status) => {
        try {
            // await axios.post('/api/pharmacy/prescriptions/validate', { prescriptionId: id, status });
            setPrescriptions(prescriptions.map(p =>
                p.id === id ? { ...p, status } : p
            ));
            alert(`Prescription ${status}`);
        } catch (error) {
            console.error('Error validating prescription:', error);
        }
    };

    const lowStockItems = inventory.filter(item => item.stock < item.minStock);

    return (
        <div className="pharmacist-dashboard">
            <Sidebar
                role="pharmacist"
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                user={user}
            />

            <div className="dashboard-main">
                <div className="dashboard-header">
                    <h2>Pharmacy Dashboard</h2>
                </div>

                {activeTab === 'overview' && (
                    <div className="dashboard-content">
                        <div className="content-header">
                            <h1>Dashboard Overview</h1>
                            <p>Welcome to your pharmacy portal</p>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon blue">📋</div>
                                <div className="stat-info">
                                    <h3>{prescriptions.filter(p => p.status === 'pending').length}</h3>
                                    <p>Pending Prescriptions</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon green">📦</div>
                                <div className="stat-info">
                                    <h3>{inventory.length}</h3>
                                    <p>Total Medicines</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon red">⚠️</div>
                                <div className="stat-info">
                                    <h3>{lowStockItems.length}</h3>
                                    <p>Low Stock Alerts</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon purple">💰</div>
                                <div className="stat-info">
                                    <h3>₹45,280</h3>
                                    <p>Today's Revenue</p>
                                </div>
                            </div>
                        </div>

                        <div className="dashboard-grid">
                            <div className="dashboard-card">
                                <div className="card-header">
                                    <h2>Recent Prescriptions</h2>
                                    <button className="btn-link" onClick={() => setActiveTab('prescriptions')}>View All</button>
                                </div>
                                <div className="prescriptions-list">
                                    {prescriptions.slice(0, 3).map(prescription => (
                                        <div key={prescription.id} className="prescription-item">
                                            <div className="prescription-info">
                                                <h4>{prescription.patient}</h4>
                                                <p>{prescription.uploadedAt}</p>
                                            </div>
                                            <span className={`badge badge-${prescription.status === 'pending' ? 'warning' : prescription.status === 'validated' ? 'primary' : 'success'}`}>
                                                {prescription.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="dashboard-card">
                                <div className="card-header">
                                    <h2>Low Stock Alerts</h2>
                                    <button className="btn-link" onClick={() => setActiveTab('inventory')}>Manage</button>
                                </div>
                                <div className="alerts-list">
                                    {lowStockItems.map(item => (
                                        <div key={item.id} className="alert-item">
                                            <div className="alert-info">
                                                <h4>{item.name}</h4>
                                                <p>Current: {item.stock} | Min: {item.minStock}</p>
                                            </div>
                                            <button className="btn btn-secondary btn-sm">Reorder</button>
                                        </div>
                                    ))}
                                    {lowStockItems.length === 0 && (
                                        <p className="text-muted">All items are well stocked</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'prescriptions' && (
                    <div className="dashboard-content">
                        <div className="content-header">
                            <h1>Prescription Management</h1>
                            <button className="btn btn-primary">+ Upload Prescription</button>
                        </div>

                        <div className="prescriptions-section">
                            <div className="prescriptions-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Patient</th>
                                            <th>Uploaded At</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {prescriptions.map(prescription => (
                                            <tr key={prescription.id}>
                                                <td>#{prescription.id}</td>
                                                <td>{prescription.patient}</td>
                                                <td>{prescription.uploadedAt}</td>
                                                <td>
                                                    <span className={`badge badge-${prescription.status === 'pending' ? 'warning' : prescription.status === 'validated' ? 'primary' : 'success'}`}>
                                                        {prescription.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button className="btn btn-secondary btn-sm">View</button>
                                                    {prescription.status === 'pending' && (
                                                        <button className="btn btn-primary btn-sm" onClick={() => handleValidatePrescription(prescription.id, 'validated')}>Validate</button>
                                                    )}
                                                    {prescription.status === 'validated' && (
                                                        <button className="btn btn-accent btn-sm">Process Order</button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="upload-section">
                                <div className="dashboard-card">
                                    <h2>Upload New Prescription</h2>
                                    <div className="upload-area">
                                        <div className="upload-icon">📄</div>
                                        <p>Drag and drop prescription image or click to browse</p>
                                        <input type="file" accept="image/*" className="file-input" />
                                        <button className="btn btn-primary">Upload</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div className="dashboard-content">
                        <div className="content-header">
                            <h1>Inventory Management</h1>
                            <div className="search-box">
                                <input type="text" placeholder="Search medicines..." className="form-input" />
                            </div>
                        </div>

                        <div className="inventory-section">
                            <div className="inventory-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Medicine Name</th>
                                            <th>Category</th>
                                            <th>Stock</th>
                                            <th>Min Stock</th>
                                            <th>Price (₹)</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {inventory.map(item => (
                                            <tr key={item.id} className={item.stock < item.minStock ? 'low-stock-row' : ''}>
                                                <td>{item.name}</td>
                                                <td><span className="badge">{item.category}</span></td>
                                                <td>
                                                    <span className={item.stock < item.minStock ? 'stock-low' : 'stock-ok'}>
                                                        {item.stock}
                                                    </span>
                                                </td>
                                                <td>{item.minStock}</td>
                                                <td>₹{item.price}</td>
                                                <td>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => addToCart(item)}>Add to Cart</button>
                                                    <button className="btn btn-primary btn-sm">Update</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="dashboard-content">
                        <div className="content-header">
                            <h1>Order Processing</h1>
                            <p>Current cart: {cart.length} items</p>
                        </div>

                        <div className="orders-section">
                            <div className="cart-section">
                                <div className="dashboard-card">
                                    <h2>Shopping Cart</h2>
                                    {cart.length === 0 ? (
                                        <div className="empty-cart">
                                            <div className="empty-icon">🛒</div>
                                            <p>Your cart is empty</p>
                                            <button className="btn btn-primary" onClick={() => setActiveTab('inventory')}>Browse Medicines</button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="cart-items">
                                                {cart.map(item => (
                                                    <div key={item.id} className="cart-item">
                                                        <div className="cart-item-info">
                                                            <h4>{item.name}</h4>
                                                            <p>₹{item.price} per unit</p>
                                                        </div>
                                                        <div className="cart-item-controls">
                                                            <div className="quantity-control">
                                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                                                                <span>{item.quantity}</span>
                                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                                                            </div>
                                                            <div className="cart-item-total">₹{item.price * item.quantity}</div>
                                                            <button className="btn-remove" onClick={() => removeFromCart(item.id)}>×</button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="cart-summary">
                                                <div className="summary-row">
                                                    <span>Subtotal:</span>
                                                    <span>₹{getTotalAmount()}</span>
                                                </div>
                                                <div className="summary-row">
                                                    <span>Tax (5%):</span>
                                                    <span>₹{(getTotalAmount() * 0.05).toFixed(2)}</span>
                                                </div>
                                                <div className="summary-row total">
                                                    <span>Total:</span>
                                                    <span>₹{(getTotalAmount() * 1.05).toFixed(2)}</span>
                                                </div>
                                                <button className="btn btn-primary btn-block">Proceed to Payment</button>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="dashboard-card">
                                    <h2>Payment Integration</h2>
                                    <div className="payment-options">
                                        <div className="payment-option">
                                            <input type="radio" name="payment" id="razorpay" defaultChecked />
                                            <label htmlFor="razorpay">
                                                <span className="payment-icon">💳</span>
                                                <span>Razorpay</span>
                                            </label>
                                        </div>
                                        <div className="payment-option">
                                            <input type="radio" name="payment" id="stripe" />
                                            <label htmlFor="stripe">
                                                <span className="payment-icon">💳</span>
                                                <span>Stripe</span>
                                            </label>
                                        </div>
                                        <div className="payment-option">
                                            <input type="radio" name="payment" id="cod" />
                                            <label htmlFor="cod">
                                                <span className="payment-icon">💵</span>
                                                <span>Cash on Delivery</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'sales' && (
                    <div className="dashboard-content">
                        <div className="content-header">
                            <h1>Sales History</h1>
                            <select className="form-select" style={{ width: 'auto' }}>
                                <option>Today</option>
                                <option>This Week</option>
                                <option>This Month</option>
                            </select>
                        </div>

                        <div className="sales-section">
                            <div className="dashboard-card">
                                <h2>Recent Orders</h2>
                                <div className="sales-table">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Order ID</th>
                                                <th>Customer</th>
                                                <th>Items</th>
                                                <th>Amount</th>
                                                <th>Payment</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>#ORD001</td>
                                                <td>John Doe</td>
                                                <td>3</td>
                                                <td>₹1,250</td>
                                                <td><span className="badge badge-success">Paid</span></td>
                                                <td><span className="badge badge-primary">Delivered</span></td>
                                            </tr>
                                            <tr>
                                                <td>#ORD002</td>
                                                <td>Jane Smith</td>
                                                <td>5</td>
                                                <td>₹2,480</td>
                                                <td><span className="badge badge-success">Paid</span></td>
                                                <td><span className="badge badge-warning">Processing</span></td>
                                            </tr>
                                            <tr>
                                                <td>#ORD003</td>
                                                <td>Robert Johnson</td>
                                                <td>2</td>
                                                <td>₹890</td>
                                                <td><span className="badge badge-warning">Pending</span></td>
                                                <td><span className="badge badge-warning">Pending</span></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PharmacistDashboard;
