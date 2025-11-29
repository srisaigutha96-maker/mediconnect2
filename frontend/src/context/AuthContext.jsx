import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Configure axios defaults
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
    }, [token]);

    // Restore user from localStorage on mount
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error('Error parsing stored user:', error);
                localStorage.removeItem('user');
            }
        }
    }, []);

    // Verify token on mount
    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                // You could add a /api/auth/verify endpoint if needed
                setLoading(false);
            } catch (error) {
                console.error('Token verification failed:', error);
                logout();
            }
        };

        verifyToken();
    }, []);

    const login = useCallback(async (email, password, expectedRole = null) => {
        try {
            let endpoint = '/api/auth/login';

            // Use specific endpoints for different roles
            if (expectedRole === 'doctor') {
                endpoint = '/api/doctors/login';
            } else if (expectedRole === 'pharmacist') {
                // Assuming pharmacist uses the main auth or a specific one. 
                // If pharmacist is a User with role 'pharmacist', then /api/auth/login is correct.
                // If Pharmacist is a separate model, we need to know.
                // For now, let's assume standard auth unless specified otherwise, 
                // but if there is a pharmacist model/route, we'd add it here.
                // checking previous file list, there was no pharmacistRoutes.js with login.
                endpoint = '/api/auth/login';
            }

            const response = await axios.post(endpoint, { email, password });
            const { token, user } = response.data;

            // Validate role if specified
            if (expectedRole && user.role !== expectedRole) {
                return {
                    success: false,
                    message: `This account is registered as ${user.role}. Please use the ${user.role} login page.`
                };
            }

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setToken(token);
            setUser(user);

            return { success: true, user };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    }, []);

    const register = useCallback(async (userData) => {
        try {
            const response = await axios.post('/api/auth/register', userData);
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setToken(token);
            setUser(user);

            return { success: true, user };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    }, []);

    // Helper function to get dashboard path based on role
    const getRoleDashboard = useCallback((role) => {
        const dashboardMap = {
            patient: '/dashboard',
            doctor: '/dashboard/doctor',
            pharmacist: '/dashboard/pharmacist',
            admin: '/dashboard/admin'
        };
        return dashboardMap[role] || '/dashboard';
    }, []);

    const value = {
        user,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        getRoleDashboard
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
